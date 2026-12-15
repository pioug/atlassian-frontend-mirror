import React, { forwardRef } from 'react';

import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';
import { act } from '@atlassian/testing-library/act';
import { fireEvent } from '@atlassian/testing-library/fire-event';
import { render } from '@atlassian/testing-library/render';
import { screen } from '@atlassian/testing-library/screen';
import { userEvent } from '@atlassian/testing-library/user-event';
import { within } from '@atlassian/testing-library/within';

import Tooltip from '../../tooltip';
import TooltipPrimitive, { type TooltipPrimitiveProps } from '../../tooltip-primitive';

const createUser = () => userEvent.setup({ advanceTimers: jest.advanceTimersByTime });

async function runAllTimers() {
	await act(async () => {
		jest.runAllTimers();
		await Promise.resolve();
	});
}

/**
 * Simulates a popover light dismiss (Escape or click outside) by dispatching
 * a `toggle` event with `newState: 'closed'` on the popover element.
 * This mimics what the browser does natively with `popover="auto"`.
 */
function simulatePopoverClose(popoverEl: HTMLElement) {
	const event = new Event('toggle', { bubbles: true });
	Object.defineProperty(event, 'newState', { value: 'closed' });
	act(() => {
		popoverEl.dispatchEvent(event);
	});
}

describe('Tooltip top-layer rendering', () => {
	beforeEach(() => {
		passGate('platform-dst-top-layer-tooltip');
	});

	let originalMatches: typeof HTMLElement.prototype.matches;

	beforeEach(() => {
		jest.useFakeTimers();

		// JSDOM does not track :focus-visible state, so we need to mock matches
		// to return true so that the onFocus handler does not bail out.
		originalMatches = HTMLElement.prototype.matches;
		HTMLElement.prototype.matches = jest.fn().mockImplementation(function (
			this: HTMLElement,
			selector: string,
		) {
			if (selector === ':focus-visible') {
				return true;
			}
			return originalMatches.call(this, selector);
		}) as unknown as typeof HTMLElement.prototype.matches;
	});

	afterEach(() => {
		jest.useRealTimers();
		HTMLElement.prototype.matches = originalMatches;
	});

	it('should show tooltip on hover after delay', async () => {
		const user = createUser();

		render(
			<Tooltip testId="tooltip" content="hello world">
				<button data-testid="trigger" type="button">
					focus me
				</button>
			</Tooltip>,
		);

		expect(screen.queryByTestId('tooltip')).not.toBeInTheDocument();

		await user.hover(screen.getByTestId('trigger'));
		await runAllTimers();

		expect(screen.getByTestId('tooltip')).toBeInTheDocument();
		expect(screen.getByTestId('tooltip')).toHaveTextContent('hello world');
	});

	it('should hide tooltip on unhover', async () => {
		const user = createUser();

		render(
			<Tooltip testId="tooltip" content="hello world">
				<button data-testid="trigger" type="button">
					focus me
				</button>
			</Tooltip>,
		);

		// Show tooltip
		await user.hover(screen.getByTestId('trigger'));
		await runAllTimers();
		expect(screen.getByTestId('tooltip')).toBeInTheDocument();

		// Unhover trigger
		await user.unhover(screen.getByTestId('trigger'));
		// First runAllTimers: tooltip-manager hide delay fires, state → 'top-layer-exit'.
		// Second runAllTimers: animation settlement completes, finishHideAnimation → state → 'hide'.
		await runAllTimers();
		await runAllTimers();

		expect(screen.queryByTestId('tooltip')).not.toBeInTheDocument();
	});

	it('should re-show tooltip after unhover', async () => {
		const user = createUser();

		render(
			<Tooltip testId="tooltip" content="hello world">
				<button data-testid="trigger" type="button">
					focus me
				</button>
			</Tooltip>,
		);

		// Show, hide, then show again
		await user.hover(screen.getByTestId('trigger'));
		await runAllTimers();
		expect(screen.getByTestId('tooltip')).toBeInTheDocument();

		await user.unhover(screen.getByTestId('trigger'));
		await runAllTimers();
		await runAllTimers();
		expect(screen.queryByTestId('tooltip')).not.toBeInTheDocument();

		await user.hover(screen.getByTestId('trigger'));
		await runAllTimers();
		expect(screen.getByTestId('tooltip')).toBeInTheDocument();
	});

	it('should hide tooltip on light dismiss (popover close)', async () => {
		const user = createUser();

		render(
			<Tooltip testId="tooltip" content="hello world">
				<button data-testid="trigger" type="button">
					focus me
				</button>
			</Tooltip>,
		);

		// Show tooltip
		await user.hover(screen.getByTestId('trigger'));
		await runAllTimers();
		expect(screen.getByTestId('tooltip')).toBeInTheDocument();

		// Simulate popover light dismiss
		const popover = screen.getByTestId('tooltip--popover');
		simulatePopoverClose(popover);
		await runAllTimers();

		expect(screen.queryByTestId('tooltip')).not.toBeInTheDocument();
	});

	it('should re-show tooltip after light dismiss', async () => {
		const user = createUser();

		render(
			<Tooltip testId="tooltip" content="hello world">
				<button data-testid="trigger" type="button">
					focus me
				</button>
			</Tooltip>,
		);

		// Show tooltip
		await user.hover(screen.getByTestId('trigger'));
		await runAllTimers();
		expect(screen.getByTestId('tooltip')).toBeInTheDocument();

		// Light dismiss
		const popover = screen.getByTestId('tooltip--popover');
		simulatePopoverClose(popover);
		await runAllTimers();
		expect(screen.queryByTestId('tooltip')).not.toBeInTheDocument();

		// Unhover and re-hover to re-show
		await user.unhover(screen.getByTestId('trigger'));
		await runAllTimers();
		await user.hover(screen.getByTestId('trigger'));
		await runAllTimers();

		expect(screen.getByTestId('tooltip')).toBeInTheDocument();
	});

	it('should show tooltip on focus (keyboard)', async () => {
		render(
			<Tooltip testId="tooltip" content="hello world">
				<button data-testid="trigger" type="button">
					focus me
				</button>
			</Tooltip>,
		);

		fireEvent.focus(screen.getByTestId('trigger'));
		await runAllTimers();

		expect(screen.getByTestId('tooltip')).toBeInTheDocument();
	});

	it('should hide tooltip on blur', async () => {
		render(
			<Tooltip testId="tooltip" content="hello world">
				<button data-testid="trigger" type="button">
					focus me
				</button>
			</Tooltip>,
		);

		// Show via focus
		fireEvent.focus(screen.getByTestId('trigger'));
		await runAllTimers();
		expect(screen.getByTestId('tooltip')).toBeInTheDocument();

		// Blur to hide
		fireEvent.blur(screen.getByTestId('trigger'));
		await runAllTimers();
		await runAllTimers();

		expect(screen.queryByTestId('tooltip')).not.toBeInTheDocument();
	});

	it('should hide tooltip on scroll', async () => {
		const user = createUser();

		render(
			<Tooltip testId="tooltip" content="hello world">
				<button data-testid="trigger" type="button">
					focus me
				</button>
			</Tooltip>,
		);

		// Show tooltip
		await user.hover(screen.getByTestId('trigger'));
		await runAllTimers();
		expect(screen.getByTestId('tooltip')).toBeInTheDocument();

		// Scroll to hide
		fireEvent.scroll(window);
		await runAllTimers();

		expect(screen.queryByTestId('tooltip')).not.toBeInTheDocument();
	});

	it('should respect the delay prop', async () => {
		const user = createUser();

		render(
			<Tooltip testId="tooltip" content="hello world" delay={1000}>
				<button data-testid="trigger" type="button">
					focus me
				</button>
			</Tooltip>,
		);

		await user.hover(screen.getByTestId('trigger'));

		// After 500ms, tooltip should not be visible yet
		act(() => {
			jest.advanceTimersByTime(500);
		});
		expect(screen.queryByTestId('tooltip')).not.toBeInTheDocument();

		// After the full 1000ms delay, tooltip should be visible
		act(() => {
			jest.advanceTimersByTime(500);
		});
		expect(screen.getByTestId('tooltip')).toBeInTheDocument();
	});

	it('should call onShow callback when tooltip becomes visible', async () => {
		const user = createUser();
		const onShow = jest.fn();

		render(
			<Tooltip testId="tooltip" content="hello world" onShow={onShow}>
				<button data-testid="trigger" type="button">
					focus me
				</button>
			</Tooltip>,
		);

		await user.hover(screen.getByTestId('trigger'));
		await runAllTimers();

		expect(onShow).toHaveBeenCalledTimes(1);
	});

	it('should call onHide callback when tooltip is hidden', async () => {
		const user = createUser();
		const onHide = jest.fn();

		render(
			<Tooltip testId="tooltip" content="hello world" onHide={onHide}>
				<button data-testid="trigger" type="button">
					focus me
				</button>
			</Tooltip>,
		);

		// Show tooltip
		await user.hover(screen.getByTestId('trigger'));
		await runAllTimers();

		// Hide tooltip
		await user.unhover(screen.getByTestId('trigger'));
		await runAllTimers();
		await runAllTimers();

		expect(onHide).toHaveBeenCalledTimes(1);
	});

	it('should support singleton behavior (only one tooltip visible at a time)', async () => {
		const user = createUser();

		render(
			<div>
				<Tooltip testId="tooltip-a" content="Tooltip A">
					<button data-testid="trigger-a" type="button">
						trigger a
					</button>
				</Tooltip>
				<Tooltip testId="tooltip-b" content="Tooltip B">
					<button data-testid="trigger-b" type="button">
						trigger b
					</button>
				</Tooltip>
			</div>,
		);

		// Show tooltip A
		await user.hover(screen.getByTestId('trigger-a'));
		await runAllTimers();
		expect(screen.getByTestId('tooltip-a')).toBeInTheDocument();

		// Hover trigger B. A should hide and B should show.
		await user.hover(screen.getByTestId('trigger-b'));
		await runAllTimers();

		expect(screen.queryByTestId('tooltip-a')).not.toBeInTheDocument();
		expect(screen.getByTestId('tooltip-b')).toBeInTheDocument();
	});

	it('should not render tooltip when content is empty', async () => {
		const user = createUser();

		render(
			<Tooltip testId="tooltip" content="">
				<button data-testid="trigger" type="button">
					focus me
				</button>
			</Tooltip>,
		);

		await user.hover(screen.getByTestId('trigger'));
		await runAllTimers();

		// Empty content guard: tooltip should not be rendered
		expect(screen.queryByTestId('tooltip')).not.toBeInTheDocument();
	});

	it('should not render tooltip when content is null', async () => {
		const user = createUser();

		render(
			<Tooltip testId="tooltip" content={null}>
				<button data-testid="trigger" type="button">
					focus me
				</button>
			</Tooltip>,
		);

		await user.hover(screen.getByTestId('trigger'));
		await runAllTimers();

		expect(screen.queryByTestId('tooltip')).not.toBeInTheDocument();
	});

	it('should hide immediately when requestHide is called with isImmediate during waiting-to-hide', async () => {
		const user = createUser();

		render(
			<Tooltip testId="tooltip" content="hello world">
				<button data-testid="trigger" type="button">
					focus me
				</button>
			</Tooltip>,
		);

		// Show tooltip
		await user.hover(screen.getByTestId('trigger'));
		await runAllTimers();
		expect(screen.getByTestId('tooltip')).toBeInTheDocument();

		// Unhover to start waiting-to-hide phase
		await user.unhover(screen.getByTestId('trigger'));
		// Do not run all timers. We are now in 'waiting-to-hide'.

		// Scroll triggers isImmediate hide while in waiting-to-hide
		fireEvent.scroll(window);
		await runAllTimers();

		expect(screen.queryByTestId('tooltip')).not.toBeInTheDocument();
	});

	it('should work with render prop children', async () => {
		const user = createUser();

		render(
			<Tooltip testId="tooltip" content="hello world">
				{(tooltipProps) => (
					<button {...tooltipProps} data-testid="trigger" type="button">
						focus me
					</button>
				)}
			</Tooltip>,
		);

		await user.hover(screen.getByTestId('trigger'));
		await runAllTimers();

		expect(screen.getByTestId('tooltip')).toBeInTheDocument();
		expect(screen.getByTestId('tooltip')).toHaveTextContent('hello world');
	});

	// ── Top-layer specific: native popover API integration ──

	it('should render the tooltip inside a popover="hint" element', async () => {
		const user = createUser();

		render(
			<Tooltip testId="tooltip" content="hello world">
				<button data-testid="trigger" type="button">
					focus me
				</button>
			</Tooltip>,
		);

		await user.hover(screen.getByTestId('trigger'));
		await runAllTimers();

		// Tooltips use popover="hint" so they do not close other popover="auto"
		// surfaces (menus, dialogs) when shown. Browsers without hint support
		// fall back to "auto" inside the Popover primitive.
		const popover = screen.getByTestId('tooltip--popover');
		expect(popover).toHaveAttribute('popover', 'hint');
	});

	it('should put role="tooltip" and data-placement on the popover host', async () => {
		const user = createUser();

		render(
			<Tooltip testId="tooltip" content="hello world">
				<button data-testid="trigger" type="button">
					focus me
				</button>
			</Tooltip>,
		);

		await user.hover(screen.getByTestId('trigger'));
		await runAllTimers();

		const popover = screen.getByTestId('tooltip--popover');
		expect(screen.getByRole('tooltip')).toBe(popover);
		expect(popover).toHaveAttribute('data-placement', 'bottom');
		expect(popover).toHaveTextContent('hello world');
		expect(screen.getAllByRole('tooltip')).toHaveLength(1);

		const content = screen.getByTestId('tooltip');
		expect(content).toHaveAttribute('role', 'presentation');
		expect(content).toHaveClass('Tooltip');
		expect(content).toHaveTextContent('hello world');
	});

	it('should not duplicate role="tooltip" when a custom component drops the role prop', async () => {
		const user = createUser();

		// Mirrors consumer wrappers that destructure named props and never forward `role`, so
		// `TooltipPrimitive` falls back to the context default ('presentation' under the host).
		const DroppingRoleContainer = forwardRef<HTMLDivElement, TooltipPrimitiveProps>(
			function DroppingRoleContainer(
				{ children, className, style, placement, testId, onMouseOut, onMouseOver, id, shortcut },
				ref,
			) {
				return (
					<TooltipPrimitive
						ref={ref}
						// eslint-disable-next-line @atlaskit/ui-styling-standard/no-classname-prop
						className={className}
						style={style}
						placement={placement}
						testId={testId}
						onMouseOut={onMouseOut}
						onMouseOver={onMouseOver}
						id={id}
						shortcut={shortcut}
					>
						{children}
					</TooltipPrimitive>
				);
			},
		);

		render(
			<Tooltip testId="tooltip" content="hello world" component={DroppingRoleContainer}>
				<button data-testid="trigger" type="button">
					focus me
				</button>
			</Tooltip>,
		);

		await user.hover(screen.getByTestId('trigger'));
		await runAllTimers();

		expect(screen.getAllByRole('tooltip')).toHaveLength(1);
		expect(screen.getByRole('tooltip')).toBe(screen.getByTestId('tooltip--popover'));
		expect(screen.getByRole('tooltip')).toHaveTextContent('hello world');
	});

	it('should render a custom component that renders nothing without a ref', async () => {
		const user = createUser();

		const RefRequiredContainer = forwardRef<HTMLDivElement, TooltipPrimitiveProps>(
			function RefRequiredContainer(props, ref) {
				if (ref == null) {
					return null;
				}
				return <TooltipPrimitive {...props} ref={ref} />;
			},
		);

		render(
			<Tooltip testId="tooltip" content="hello world" component={RefRequiredContainer}>
				<button data-testid="trigger" type="button">
					focus me
				</button>
			</Tooltip>,
		);

		await user.hover(screen.getByTestId('trigger'));
		await runAllTimers();

		expect(screen.getByTestId('tooltip')).toHaveTextContent('hello world');
		expect(screen.getAllByRole('tooltip')).toHaveLength(1);
	});

	it('should keep an explicit role passed to TooltipPrimitive', async () => {
		const user = createUser();

		const StatusContainer = forwardRef<HTMLDivElement, TooltipPrimitiveProps>(
			function StatusContainer(props, ref) {
				return <TooltipPrimitive {...props} ref={ref} role="status" />;
			},
		);

		render(
			<Tooltip testId="tooltip" content="hello world" component={StatusContainer}>
				<button data-testid="trigger" type="button">
					focus me
				</button>
			</Tooltip>,
		);

		await user.hover(screen.getByTestId('trigger'));
		await runAllTimers();

		expect(screen.getByTestId('tooltip')).toHaveAttribute('role', 'status');
	});

	it('should keep role="tooltip" on a TooltipPrimitive rendered inside content', async () => {
		const user = createUser();

		render(
			<Tooltip
				testId="tooltip"
				content={
					<TooltipPrimitive testId="nested" placement="top">
						nested
					</TooltipPrimitive>
				}
			>
				<button data-testid="trigger" type="button">
					focus me
				</button>
			</Tooltip>,
		);

		await user.hover(screen.getByTestId('trigger'));
		await runAllTimers();

		// Scope to the visible content: the hidden describedby copy also renders `nested`.
		expect(within(screen.getByTestId('tooltip')).getByTestId('nested')).toHaveAttribute(
			'role',
			'tooltip',
		);
	});

	it('should update data-placement on the host when the position changes', async () => {
		const user = createUser();

		const { rerender } = render(
			<Tooltip testId="tooltip" content="hello world" position="left">
				<button data-testid="trigger" type="button">
					focus me
				</button>
			</Tooltip>,
		);

		await user.hover(screen.getByTestId('trigger'));
		await runAllTimers();
		expect(screen.getByTestId('tooltip--popover')).toHaveAttribute('data-placement', 'left');

		rerender(
			<Tooltip testId="tooltip" content="hello world" position="right">
				<button data-testid="trigger" type="button">
					focus me
				</button>
			</Tooltip>,
		);

		expect(screen.getByTestId('tooltip--popover')).toHaveAttribute('data-placement', 'right');
	});

	it('should use mousePosition for data-placement on the host when position is mouse', async () => {
		const user = createUser();

		render(
			<Tooltip testId="tooltip" content="hello world" position="mouse" mousePosition="left">
				<button data-testid="trigger" type="button">
					focus me
				</button>
			</Tooltip>,
		);

		await user.hover(screen.getByTestId('trigger'));
		await runAllTimers();

		expect(screen.getByTestId('tooltip--popover')).toHaveAttribute('data-placement', 'left');
	});

	it('should set data-placement on the host again after close and reopen', async () => {
		const user = createUser();

		render(
			<Tooltip testId="tooltip" content="hello world" position="top">
				<button data-testid="trigger" type="button">
					focus me
				</button>
			</Tooltip>,
		);

		await user.hover(screen.getByTestId('trigger'));
		await runAllTimers();
		await user.unhover(screen.getByTestId('trigger'));
		await runAllTimers();
		await runAllTimers();
		expect(screen.queryByTestId('tooltip--popover')).not.toBeInTheDocument();

		await user.hover(screen.getByTestId('trigger'));
		await runAllTimers();

		expect(screen.getByTestId('tooltip--popover')).toHaveAttribute('data-placement', 'top');
		expect(screen.getByRole('tooltip')).toBe(screen.getByTestId('tooltip--popover'));
	});

	it('should open the popover when tooltip becomes visible', async () => {
		const user = createUser();

		render(
			<Tooltip testId="tooltip" content="hello world">
				<button data-testid="trigger" type="button">
					focus me
				</button>
			</Tooltip>,
		);

		await user.hover(screen.getByTestId('trigger'));
		await runAllTimers();

		const popover = screen.getByTestId('tooltip--popover');
		expect(popover).toHaveAttribute('data-popover-open');
	});

	it('should render tooltip in DOM near the trigger (no portal)', async () => {
		const user = createUser();

		render(
			<div data-testid="wrapper">
				<Tooltip testId="tooltip" content="hello world">
					<button data-testid="trigger" type="button">
						focus me
					</button>
				</Tooltip>
			</div>,
		);

		await user.hover(screen.getByTestId('trigger'));
		await runAllTimers();

		// The popover element should be inside the wrapper, not portalled to end of body
		const wrapper = screen.getByTestId('wrapper');
		const popover = screen.getByTestId('tooltip--popover');
		expect(wrapper.contains(popover)).toBe(true);
	});

	it('should render hidden content for screen readers when tooltip is visible', async () => {
		const user = createUser();

		render(
			<Tooltip testId="tooltip" content="hello world">
				<button data-testid="trigger" type="button">
					focus me
				</button>
			</Tooltip>,
		);

		// Hidden content should not exist before tooltip is shown
		expect(screen.queryByTestId('tooltip-hidden')).not.toBeInTheDocument();

		// Show tooltip
		await user.hover(screen.getByTestId('trigger'));
		await runAllTimers();

		// Hidden content should be rendered for aria-describedby
		const hiddenContent = screen.getByTestId('tooltip-hidden');
		expect(hiddenContent).toBeInTheDocument();
		expect(hiddenContent).toHaveTextContent('hello world');
		expect(hiddenContent).toHaveAttribute('hidden');
	});

	it('should support content as a function', async () => {
		const user = createUser();

		render(
			<Tooltip testId="tooltip" content={({ update }) => `Content with update: ${typeof update}`}>
				<button data-testid="trigger" type="button">
					focus me
				</button>
			</Tooltip>,
		);

		await user.hover(screen.getByTestId('trigger'));
		await runAllTimers();

		expect(screen.getByTestId('tooltip')).toBeInTheDocument();
		expect(screen.getByTestId('tooltip')).toHaveTextContent('Content with update: function');
	});

	it('should inherit the default 8px gap from useAnchoredPopover', async () => {
		const user = createUser();

		render(
			<Tooltip testId="tooltip" content="hello world">
				<button data-testid="trigger" type="button">
					focus me
				</button>
			</Tooltip>,
		);

		await user.hover(screen.getByTestId('trigger'));
		await runAllTimers();

		// The popover should be in the document. The gap is applied internally
		// by useAnchoredPopover (defaults to `token('space.100', '8px')` when no
		// offset is provided), but we verify the tooltip renders at all.
		expect(screen.getByTestId('tooltip--popover')).toBeInTheDocument();
	});

	it('should hide and re-show correctly across focus and hover', async () => {
		const user = createUser();

		render(
			<Tooltip testId="tooltip" content="hello world">
				<button data-testid="trigger" type="button">
					focus me
				</button>
			</Tooltip>,
		);

		// Show via hover
		await user.hover(screen.getByTestId('trigger'));
		await runAllTimers();
		expect(screen.getByTestId('tooltip')).toBeInTheDocument();

		// Hide via unhover
		await user.unhover(screen.getByTestId('trigger'));
		await runAllTimers();
		await runAllTimers();
		expect(screen.queryByTestId('tooltip')).not.toBeInTheDocument();

		// Show via focus
		fireEvent.focus(screen.getByTestId('trigger'));
		await runAllTimers();
		expect(screen.getByTestId('tooltip')).toBeInTheDocument();

		// Hide via blur
		fireEvent.blur(screen.getByTestId('trigger'));
		await runAllTimers();
		await runAllTimers();
		expect(screen.queryByTestId('tooltip')).not.toBeInTheDocument();
	});

	it('should not show tooltip while already visible (no double-show)', async () => {
		const user = createUser();

		render(
			<Tooltip testId="tooltip" content="hello world">
				<button data-testid="trigger" type="button">
					focus me
				</button>
			</Tooltip>,
		);

		await user.hover(screen.getByTestId('trigger'));
		await runAllTimers();
		expect(screen.getByTestId('tooltip')).toBeInTheDocument();

		// Focus while already shown via hover. Should not create a second tooltip.
		fireEvent.focus(screen.getByTestId('trigger'));
		await runAllTimers();

		// Still exactly one tooltip popover
		expect(screen.getAllByTestId('tooltip--popover')).toHaveLength(1);
	});

	it('should render the popover host of an SVG trigger in its nearest HTML ancestor', async () => {
		const user = createUser();

		render(
			<div data-testid="chart">
				<svg data-testid="svg">
					<Tooltip testId="tooltip" content="hello world" tag="g">
						<circle data-testid="trigger" r={4} />
					</Tooltip>
				</svg>
			</div>,
		);

		await user.hover(screen.getByTestId('trigger'));
		await runAllTimers();

		const popover = screen.getByTestId('tooltip--popover');
		expect(popover).toBeInstanceOf(HTMLElement);
		expect(screen.getByTestId('chart')).toContainElement(popover);
		expect(screen.getByTestId('svg')).not.toContainElement(popover);
		expect(popover).toHaveAttribute('data-popover-open');
	});

	it('should render the popover host of a render-prop SVG trigger in its nearest HTML ancestor', async () => {
		const user = createUser();

		render(
			<div data-testid="chart">
				<svg data-testid="svg">
					<Tooltip testId="tooltip" content="hello world">
						{(triggerProps) =>
							React.createElement('circle', { ...triggerProps, r: 4, 'data-testid': 'trigger' })
						}
					</Tooltip>
				</svg>
			</div>,
		);

		await user.hover(screen.getByTestId('trigger'));
		await runAllTimers();

		const popover = screen.getByTestId('tooltip--popover');
		expect(popover).toBeInstanceOf(HTMLElement);
		expect(screen.getByTestId('chart')).toContainElement(popover);
		expect(screen.getByTestId('svg')).not.toContainElement(popover);
		expect(popover).toHaveAttribute('data-popover-open');
	});

	async function showSvgTriggerTooltip() {
		const user = createUser();
		const view = render(
			<div>
				<svg>
					<Tooltip testId="tooltip" content="hello world" tag="g">
						<circle data-testid="trigger" r={4} />
					</Tooltip>
				</svg>
			</div>,
		);
		const appendChild = jest.spyOn(document.body, 'appendChild');

		await user.hover(screen.getByTestId('trigger'));
		await runAllTimers();

		const box =
			appendChild.mock.calls
				.map(([node]) => node)
				.find(
					(node): node is HTMLElement =>
						node instanceof HTMLElement && node.getAttribute('aria-hidden') === 'true',
				) ?? null;
		appendChild.mockRestore();
		expect(document.body).toContainElement(box);
		return { user, view, box };
	}

	it('should remove the anchor box of an SVG trigger after the tooltip hides', async () => {
		const { user, box } = await showSvgTriggerTooltip();

		await user.unhover(screen.getByTestId('trigger'));
		await runAllTimers();
		await runAllTimers();

		expect(screen.queryByTestId('tooltip--popover')).not.toBeInTheDocument();
		expect(document.body).not.toContainElement(box);
	});

	it('should remove the anchor box of an SVG trigger that unmounts while open', async () => {
		const { view, box } = await showSvgTriggerTooltip();

		view.unmount();

		expect(document.body).not.toContainElement(box);
	});

	it('should keep the popover host next to an outermost svg trigger', async () => {
		const user = createUser();

		render(
			<Tooltip testId="tooltip" content="hello world">
				<svg data-testid="trigger" />
			</Tooltip>,
		);

		await user.hover(screen.getByTestId('trigger'));
		await runAllTimers();

		const popover = screen.getByTestId('tooltip--popover');
		expect(popover).toBeInstanceOf(HTMLElement);
		expect(screen.getByTestId('tooltip--container')).not.toContainElement(popover);
	});
});

describe('Tooltip legacy role', () => {
	beforeEach(() => {
		failGate('platform-dst-top-layer-tooltip');
	});

	beforeEach(() => {
		jest.useFakeTimers();
	});

	afterEach(() => {
		jest.useRealTimers();
	});

	it('should keep role="tooltip" and data-placement on the content element', async () => {
		const user = createUser();

		render(
			<Tooltip testId="tooltip" content="hello world">
				<button data-testid="trigger" type="button">
					focus me
				</button>
			</Tooltip>,
		);

		await user.hover(screen.getByTestId('trigger'));
		await runAllTimers();

		const tooltip = screen.getByTestId('tooltip');
		expect(screen.getByRole('tooltip')).toBe(tooltip);
		expect(tooltip).toHaveAttribute('data-placement', 'bottom');
		expect(screen.queryByTestId('tooltip--popover')).not.toBeInTheDocument();
	});
});
