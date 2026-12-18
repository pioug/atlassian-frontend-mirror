import React, { createRef, forwardRef, useContext } from 'react';

import AnalyticsListener from '@atlaskit/analytics-next/AnalyticsListener';
import InteractionContext, { type InteractionContextType } from '@atlaskit/interaction-context';
import { Anchor } from '@atlaskit/primitives/compiled/anchor';
import { Pressable } from '@atlaskit/primitives/compiled/pressable';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';
import { screen } from '@atlassian/testing-library/screen';
import { act, fireEvent, render } from '@atlassian/testing-library/testing-library/react';
import { userEvent } from '@atlassian/testing-library/user-event';

import { OpeningPressTrace } from '../../opening-press-trace';
import { PopupSelect } from '../../popup-select';

jest.mock('../../opening-press-trace', () => {
	const actual = jest.requireActual<typeof import('../../opening-press-trace')>(
		'../../opening-press-trace',
	);
	return { ...actual, OpeningPressTrace: jest.fn(actual.OpeningPressTrace) };
});

const options = [{ label: 'To do', value: 'todo' }];
const interactionName = 'status.popup.open';

type ContextProbeProps = {
	onContext: (context: InteractionContextType | null) => void;
};

/**
 * A trigger that reports the interaction context it renders with.
 */
const ContextProbe = forwardRef<HTMLButtonElement, ContextProbeProps>(function ContextProbe(
	{ onContext },
	ref,
) {
	onContext(useContext(InteractionContext));
	return (
		<button type="button" ref={ref}>
			Change status
		</button>
	);
});

describe.each([
	['legacy', failGate],
	['top layer', passGate],
] as const)('%s PopupSelect opening trace', (_implementation, setTopLayerGate) => {
	beforeEach(() => {
		setTopLayerGate('platform-dst-top-layer');
		jest.mocked(OpeningPressTrace).mockClear();
	});

	it('starts a click trace before the callbacks and the menu mount when bubble is stopped', async () => {
		passGate('popupselect_ufo_fix');
		let wasMenuMountedAtTrace: boolean | undefined;
		const tracePress = jest.fn(() => {
			wasMenuMountedAtTrace = screen.queryByRole('option') !== null;
		});
		const onOpen = jest.fn();
		const onMenuOpen = jest.fn();
		render(
			<div onClickCapture={(event) => event.stopPropagation()}>
				<InteractionContext.Provider value={{ hold: jest.fn(), tracePress }}>
					<PopupSelect
						options={options}
						openInteractionName={interactionName}
						onOpen={onOpen}
						onMenuOpen={onMenuOpen}
						label="Status"
						target={({ ref }) => (
							<button type="button" ref={ref}>
								Change status
							</button>
						)}
					/>
				</InteractionContext.Provider>
			</div>,
		);

		const event = new MouseEvent('click', { bubbles: true });
		fireEvent(screen.getByRole('button', { name: 'Change status' }), event);

		expect(await screen.findByRole('option', { name: 'To do' })).toBeVisible();
		expect(tracePress.mock.calls).toEqual([[interactionName, event.timeStamp]]);
		expect(wasMenuMountedAtTrace).toBe(false);
		const [traceOrder] = tracePress.mock.invocationCallOrder;
		expect(onOpen).toHaveBeenCalledTimes(1);
		expect(onMenuOpen).toHaveBeenCalledTimes(1);
		expect(traceOrder).toBeLessThan(onOpen.mock.invocationCallOrder[0] ?? 0);
		expect(traceOrder).toBeLessThan(onMenuOpen.mock.invocationCallOrder[0] ?? 0);
	});

	it('preserves the Pressable click handlers and analytics for opening and closing clicks', async () => {
		passGate('popupselect_ufo_fix');
		passGate('platform_ufo_pending_press');
		const tracePress = jest.fn();
		const confirmPendingPress = jest.fn();
		const onClick = jest.fn();
		const onEvent = jest.fn();
		const user = userEvent.setup();
		render(
			<InteractionContext.Provider value={{ hold: jest.fn(), tracePress, confirmPendingPress }}>
				<AnalyticsListener channel="atlaskit" onEvent={onEvent}>
					<PopupSelect
						options={options}
						openInteractionName={interactionName}
						label="Status"
						target={({ isOpen, ref, onKeyDown, 'aria-expanded': expanded }) => (
							<Pressable
								ref={ref}
								onKeyDown={onKeyDown}
								aria-expanded={expanded}
								interactionName={isOpen ? interactionName : undefined}
								onClick={onClick}
							>
								Change status
							</Pressable>
						)}
					/>
				</AnalyticsListener>
			</InteractionContext.Provider>,
		);

		const trigger = screen.getByRole('button', { name: 'Change status' });
		await user.click(trigger);
		expect(trigger).toHaveAttribute('aria-expanded', 'true');
		await user.click(trigger);
		expect(trigger).toHaveAttribute('aria-expanded', 'false');
		expect(tracePress.mock.calls).toEqual([[interactionName, expect.any(Number)]]);
		expect(confirmPendingPress).not.toHaveBeenCalled();
		expect(onClick).toHaveBeenCalledTimes(2);
		expect(onEvent).toHaveBeenCalledTimes(2);
	});

	it.each([
		['Enter', '{Enter}'],
		['Space', ' '],
	])(
		'traces an opening by %s once and keeps tracing Pressables in the menu',
		async (_key, keys) => {
			passGate('popupselect_ufo_fix');
			failGate('platform_ufo_pending_press');
			const tracePress = jest.fn();
			const user = userEvent.setup();
			render(
				<InteractionContext.Provider value={{ hold: jest.fn(), tracePress }}>
					<PopupSelect
						options={options}
						openInteractionName={interactionName}
						label="Status"
						target={({ ref }) => (
							<Pressable ref={ref} interactionName="status.trigger">
								Change status
							</Pressable>
						)}
						footer={<Pressable interactionName="status.menu.action">Manage statuses</Pressable>}
					/>
				</InteractionContext.Provider>,
			);

			screen.getByRole('button', { name: 'Change status' }).focus();
			await user.keyboard(keys);
			expect(await screen.findByRole('option', { name: 'To do' })).toBeVisible();
			expect(tracePress.mock.calls).toEqual([[interactionName, expect.any(Number)]]);

			await user.click(screen.getByRole('button', { name: 'Manage statuses' }));
			expect(tracePress.mock.calls).toEqual([
				[interactionName, expect.any(Number)],
				['status.menu.action', expect.any(Number)],
			]);
		},
	);

	it('traces ArrowDown once with its native timestamp', async () => {
		passGate('popupselect_ufo_fix');
		const tracePress = jest.fn();
		render(
			<InteractionContext.Provider value={{ hold: jest.fn(), tracePress }}>
				<PopupSelect
					options={options}
					openInteractionName={interactionName}
					label="Status"
					target={({ ref, onKeyDown }) => (
						<button type="button" ref={ref} onKeyDown={onKeyDown}>
							Change status
						</button>
					)}
				/>
			</InteractionContext.Provider>,
		);

		const trigger = screen.getByRole('button', { name: 'Change status' });
		const event = new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true });
		fireEvent(trigger, event);
		expect(await screen.findByRole('option', { name: 'To do' })).toBeVisible();
		fireEvent.keyDown(trigger, { key: 'ArrowDown' });
		expect(tracePress.mock.calls).toEqual([[interactionName, event.timeStamp]]);
	});

	it('keeps the Pressable trace when the gate is off', async () => {
		failGate('popupselect_ufo_fix');
		failGate('platform_ufo_pending_press');
		const tracePress = jest.fn();
		render(
			<InteractionContext.Provider value={{ hold: jest.fn(), tracePress }}>
				<PopupSelect
					options={options}
					openInteractionName={interactionName}
					label="Status"
					target={({ ref }) => (
						<Pressable ref={ref} interactionName="status.trigger">
							Change status
						</Pressable>
					)}
				/>
			</InteractionContext.Provider>,
		);

		await userEvent.click(screen.getByRole('button', { name: 'Change status' }));

		expect(tracePress.mock.calls).toEqual([['status.trigger', expect.any(Number)]]);
		expect(await screen.findByRole('option')).toBeVisible();
	});

	it.each([
		{ reason: 'its open state is controlled', name: 'priority.popup.open', isOpen: false },
		{ reason: 'it has no interaction name', name: undefined, isOpen: undefined },
	])('keeps the Pressable trace of a popup when $reason', async ({ name, isOpen }) => {
		// Such a popup never reads the gate, and the gate mocks reject a gate that is not read. The
		// status popup reads it, so the gate is on for the popup under test too.
		passGate('popupselect_ufo_fix');
		failGate('platform_ufo_pending_press');
		const tracePress = jest.fn();
		render(
			<InteractionContext.Provider value={{ hold: jest.fn(), tracePress }}>
				<PopupSelect
					options={options}
					openInteractionName={interactionName}
					label="Status"
					target={({ ref }) => (
						<Pressable ref={ref} interactionName="status.trigger">
							Change status
						</Pressable>
					)}
				/>
				<PopupSelect
					options={[{ label: 'High', value: 'high' }]}
					isOpen={isOpen}
					openInteractionName={name}
					label="Priority"
					target={({ ref }) => (
						<Pressable ref={ref} interactionName="priority.trigger">
							Change priority
						</Pressable>
					)}
				/>
			</InteractionContext.Provider>,
		);

		await userEvent.click(screen.getByRole('button', { name: 'Change priority' }));

		expect(tracePress.mock.calls).toEqual([['priority.trigger', expect.any(Number)]]);
		if (isOpen === undefined) {
			expect(await screen.findByRole('option', { name: 'High' })).toBeVisible();
		} else {
			expect(screen.queryByRole('option')).not.toBeInTheDocument();
		}
	});

	it('opens from an isOpen prop update without a trace', async () => {
		passGate('popupselect_ufo_fix');
		const tracePress = jest.fn();
		const onOpen = jest.fn();
		const popup = (isOpen?: boolean) => (
			<InteractionContext.Provider value={{ hold: jest.fn(), tracePress }}>
				<PopupSelect
					options={options}
					isOpen={isOpen}
					openInteractionName={interactionName}
					onOpen={onOpen}
					label="Status"
					target={({ ref }) => (
						<button type="button" ref={ref}>
							Change status
						</button>
					)}
				/>
			</InteractionContext.Provider>
		);
		const { rerender } = render(popup());

		rerender(popup(true));

		expect(await screen.findByRole('option', { name: 'To do' })).toBeVisible();
		expect(onOpen).toHaveBeenCalledTimes(1);
		expect(tracePress).not.toHaveBeenCalled();
	});

	it('opens via the imperative handle without a trace', async () => {
		passGate('popupselect_ufo_fix');
		const tracePress = jest.fn();
		const onOpen = jest.fn();
		const ref = createRef<PopupSelect<(typeof options)[number]>>();
		render(
			<InteractionContext.Provider value={{ hold: jest.fn(), tracePress }}>
				<PopupSelect
					ref={ref}
					options={options}
					openInteractionName={interactionName}
					onOpen={onOpen}
					label="Status"
					target={({ ref }) => (
						<button type="button" ref={ref}>
							Change status
						</button>
					)}
				/>
			</InteractionContext.Provider>,
		);

		act(() => ref.current?.open());

		expect(await screen.findByRole('option', { name: 'To do' })).toBeVisible();
		expect(onOpen).toHaveBeenCalledTimes(1);
		expect(tracePress).not.toHaveBeenCalled();
	});

	it.each([
		{
			trigger: 'an Anchor',
			setPendingPressGate: undefined,
			target: ({ ref }: { ref: React.Ref<HTMLAnchorElement> }) => (
				<Anchor ref={ref} href="#status" interactionName="status.trigger">
					Change status
				</Anchor>
			),
		},
		{
			trigger: 'a Pressable without pending presses',
			setPendingPressGate: failGate,
			target: ({ ref }: { ref: React.Ref<HTMLButtonElement> }) => (
				<Pressable ref={ref} interactionName="status.trigger">
					Change status
				</Pressable>
			),
		},
	])(
		'starts no press from $trigger that opens and closes the popup',
		async ({ setPendingPressGate, target }) => {
			passGate('popupselect_ufo_fix');
			// Only Pressable reads this gate, and the gate mocks reject a gate that is not read.
			setPendingPressGate?.('platform_ufo_pending_press');
			const tracePress = jest.fn();
			const user = userEvent.setup();
			render(
				<InteractionContext.Provider value={{ hold: jest.fn(), tracePress }}>
					<PopupSelect
						options={options}
						openInteractionName={interactionName}
						label="Status"
						target={target}
					/>
				</InteractionContext.Provider>,
			);

			const trigger = screen.getByText('Change status');
			await user.click(trigger);
			expect(await screen.findByRole('option', { name: 'To do' })).toBeVisible();
			await user.click(trigger);
			expect(screen.queryByRole('option')).not.toBeInTheDocument();
			expect(tracePress.mock.calls).toEqual([[interactionName, expect.any(Number)]]);
		},
	);

	it('gives the trigger one context that keeps the holds while it traces the opening', () => {
		passGate('popupselect_ufo_fix');
		const parent = { hold: jest.fn(), tracePress: jest.fn(), confirmPendingPress: jest.fn() };
		const seen: Array<InteractionContextType | null> = [];
		const renderTree = () => (
			<InteractionContext.Provider value={parent}>
				<PopupSelect
					options={options}
					openInteractionName={interactionName}
					label="Status"
					target={({ ref }) => (
						<ContextProbe ref={ref} onContext={(context) => seen.push(context)} />
					)}
				/>
			</InteractionContext.Provider>
		);
		const { rerender } = render(renderTree());
		rerender(renderTree());

		const [context] = seen;
		expect(seen.length).toBeGreaterThan(1);
		expect(new Set(seen).size).toBe(1);
		expect(OpeningPressTrace).toHaveBeenCalled();
		expect(context).not.toBe(parent);
		expect(context?.hold).toBe(parent.hold);
		context?.tracePress('status.trigger', 1, { pending: true });
		context?.confirmPendingPress?.('status.trigger', 2);
		expect(parent.tracePress).not.toHaveBeenCalled();
		expect(parent.confirmPendingPress).not.toHaveBeenCalled();
	});

	it('renders the target unwrapped, with the context it was given, when the gate is off', () => {
		failGate('popupselect_ufo_fix');
		const parent = { hold: jest.fn(), tracePress: jest.fn() };
		const seen: Array<InteractionContextType | null> = [];
		render(
			<InteractionContext.Provider value={parent}>
				<PopupSelect
					options={options}
					openInteractionName={interactionName}
					label="Status"
					target={({ ref }) => (
						<ContextProbe ref={ref} onContext={(context) => seen.push(context)} />
					)}
				/>
			</InteractionContext.Provider>,
		);

		expect(OpeningPressTrace).not.toHaveBeenCalled();
		expect(new Set(seen)).toEqual(new Set([parent]));
	});

	it('keeps its target mounted, and starts no press, when the name arrives after mount', async () => {
		// A popup without a name never reads the gate, and the gate mocks reject a gate that is not
		// read. The priority popup has its name from the start and reads it, so the gate is on for
		// the popup under test too.
		passGate('popupselect_ufo_fix');
		failGate('platform_ufo_pending_press');
		const tracePress = jest.fn();
		const renderTree = (name?: string) => (
			<InteractionContext.Provider value={{ hold: jest.fn(), tracePress }}>
				<PopupSelect
					options={[{ label: 'High', value: 'high' }]}
					openInteractionName="priority.popup.open"
					label="Priority"
					target={({ ref }) => (
						<button type="button" ref={ref}>
							Change priority
						</button>
					)}
				/>
				<PopupSelect
					options={options}
					openInteractionName={name}
					label="Status"
					target={({ ref }) => (
						<Pressable ref={ref} interactionName="status.trigger">
							Change status
						</Pressable>
					)}
				/>
			</InteractionContext.Provider>
		);
		const { rerender } = render(renderTree());
		const trigger = screen.getByRole('button', { name: 'Change status' });
		rerender(renderTree(interactionName));

		expect(screen.getByRole('button', { name: 'Change status' })).toBe(trigger);
		await userEvent.click(trigger);

		expect(await screen.findByRole('option', { name: 'To do' })).toBeVisible();
		expect(tracePress.mock.calls).toEqual([['status.trigger', expect.any(Number)]]);
	});

	it('does not render again for a new interaction context when the gate is off', () => {
		failGate('popupselect_ufo_fix');
		const target = jest.fn(({ ref }: { ref: React.Ref<HTMLButtonElement> }) => (
			<button type="button" ref={ref}>
				Change status
			</button>
		));
		// The same element both times, so only a context the popup reads can render it again.
		const popup = (
			<PopupSelect
				options={options}
				openInteractionName={interactionName}
				label="Status"
				target={target}
			/>
		);
		const renderTree = () => (
			<InteractionContext.Provider value={{ hold: jest.fn(), tracePress: jest.fn() }}>
				{popup}
			</InteractionContext.Provider>
		);
		const { rerender } = render(renderTree());
		const rendersBefore = target.mock.calls.length;
		rerender(renderTree());

		expect(target.mock.calls.length).toBe(rendersBefore);
	});

	it.each([
		{ reason: 'its open state is controlled', name: interactionName, isOpen: false },
		{ reason: 'it has no interaction name', name: undefined, isOpen: undefined },
	])('renders the target of a popup unwrapped when $reason', ({ name, isOpen }) => {
		// Such a popup never reads the gate, and the gate mocks reject a gate that is not read.
		render(
			<PopupSelect
				options={options}
				isOpen={isOpen}
				openInteractionName={name}
				label="Status"
				target={({ ref }) => (
					<button type="button" ref={ref}>
						Change status
					</button>
				)}
			/>,
		);

		expect(screen.getByRole('button', { name: 'Change status' })).toBeVisible();
		expect(OpeningPressTrace).not.toHaveBeenCalled();
	});

	it('opens a popup that has no interaction context', async () => {
		passGate('popupselect_ufo_fix');
		const seen: Array<InteractionContextType | null> = [];
		render(
			<PopupSelect
				options={options}
				openInteractionName={interactionName}
				label="Status"
				target={({ ref }) => <ContextProbe ref={ref} onContext={(context) => seen.push(context)} />}
			/>,
		);

		await userEvent.click(screen.getByRole('button', { name: 'Change status' }));

		expect(await screen.findByRole('option', { name: 'To do' })).toBeVisible();
		expect(new Set(seen)).toEqual(new Set([null]));
	});
});
