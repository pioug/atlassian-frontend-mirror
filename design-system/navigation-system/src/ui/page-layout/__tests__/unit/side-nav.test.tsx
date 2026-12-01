import React from 'react';

import { renderToString } from 'react-dom/server';

import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';
import { resetMatchMedia, setMediaQuery } from '@atlassian/test-utils/match-media';
import { fireEvent } from '@atlassian/testing-library/fire-event';
import { screen } from '@atlassian/testing-library/screen';
import { act, render, waitFor } from '@atlassian/testing-library/testing-library/react';
import { userEvent } from '@atlassian/testing-library/user-event';

import { Aside } from '../../aside';
import { ChatPanel } from '../../chat-panel';
import { Main } from '../../main/main';
import { PanelSplitter } from '../../panel-splitter/panel-splitter';
import * as panelSplitterProvider from '../../panel-splitter/provider';
import { Root } from '../../root';
import { SetSideNavVisibilityState } from '../../side-nav/set-side-nav-visibility-state';
import { onPeekStartDelayMs, SideNav } from '../../side-nav/side-nav';
import { SideNavVisibilityState } from '../../side-nav/side-nav-visibility-state';
import { SideNavToggleButton } from '../../side-nav/toggle-button';
import type { SideNavState } from '../../side-nav/types';
import { useToggleSideNav } from '../../side-nav/use-toggle-side-nav';
import { TopNav } from '../../top-nav/top-nav';
import { TopNavStart as RealTopNavStart } from '../../top-nav/top-nav-start';
import { useLayoutAreaSizing } from '../../use-layout-area-sizing';
import {
	filterFromConsoleErrorOutput,
	parseCssErrorRegex,
	type ResetConsoleErrorFn,
} from './_filter-from-console-error-output';

/**
 * Mocking `TopNavStart` here because JSDOM struggles to properly resolve the Compiled styles,
 * and doesn't pick up on the `pointerEvents: 'auto'` set on the real `TopNavStart`.
 * As a result it thinks that top nav items are not interactive.
 *
 * We have a browser test in `pointer-events.spec.tsx` that ensures top nav items are interactive.
 */
const TopNavStart = ({
	children,
	sideNavToggleButton,
}: React.ComponentProps<typeof RealTopNavStart>) => (
	// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop
	<div style={{ pointerEvents: 'auto' }}>
		<RealTopNavStart sideNavToggleButton={sideNavToggleButton}>{children}</RealTopNavStart>
	</div>
);

function LocalPanelSizing() {
	const sizing = useLayoutAreaSizing({
		area: 'panel',
		config: { isOpen: true, defaultWidth: 400, minWidth: 320 },
	});
	return (
		<div data-testid="local-panel" data-layout-with-panel-slot>
			local panel
			<button type="button" onClick={() => void sizing.prepareResize?.()}>
				Load sizing
			</button>
		</div>
	);
}

// JSDOM cannot resolve the responsive grid areas used when lazy sizing adopts CSS widths.
function mockInlineGridAreas() {
	const originalComputedStyle = window.getComputedStyle;
	return jest.spyOn(window, 'getComputedStyle').mockImplementation((element) => {
		const style = originalComputedStyle(element);
		const areas: Record<string, string> = {
			sidenav: 'side-nav',
			'local-panel': 'panel',
			chat: 'chat-panel',
		};
		const area = areas[element.getAttribute('data-testid') ?? ''];
		if (area) {
			Object.defineProperty(style, 'gridArea', { value: area });
		}
		return style;
	});
}

function OverlayOrderFixture() {
	const [chatOpen, setChatOpen] = React.useState(false);
	return (
		<Root defaultSideNavCollapsed>
			<TopNav>
				<TopNavStart
					sideNavToggleButton={
						<SideNavToggleButton
							expandLabel="Expand navigation"
							collapseLabel="Collapse navigation"
						/>
					}
				>
					{null}
				</TopNavStart>
			</TopNav>
			<SideNav testId="sidenav">navigation</SideNav>
			<Main>
				<button onClick={() => setChatOpen(true)}>Open chat</button>
			</Main>
			{chatOpen && <ChatPanel onClose={() => setChatOpen(false)}>chat content</ChatPanel>}
		</Root>
	);
}

describe('Side nav', () => {
	let resetConsoleErrorSpyFn: ResetConsoleErrorFn;
	beforeAll(() => {
		resetConsoleErrorSpyFn = filterFromConsoleErrorOutput(parseCssErrorRegex);
	});

	afterAll(() => {
		resetConsoleErrorSpyFn();
	});

	beforeEach(() => {
		resetMatchMedia();
	});

	describe('slot size', () => {
		it('keeps the real desktop SideNav open when a chat resize exhausts inline space', async () => {
			passGate('platform-dst-chat-panel-layout');
			const originalWidth = window.innerWidth;
			window.innerWidth = 1600;
			setMediaQuery('(min-width: 64rem)', { initial: true });
			jest.mocked(window.matchMedia).mockReturnValue(window.matchMedia('(min-width: 64rem)'));
			const rootWidth = jest
				.spyOn(HTMLElement.prototype, 'clientWidth', 'get')
				.mockReturnValue(1600);
			const onCollapse = jest.fn();
			const computedStyle = mockInlineGridAreas();
			try {
				render(
					<Root defaultSideNavCollapsed={false}>
						<SideNav testId="sidenav" onCollapse={onCollapse}>
							navigation
						</SideNav>
						<Main>
							<LocalPanelSizing />
						</Main>
						<ChatPanel testId="chat" onClose={jest.fn()}>
							<PanelSplitter label="Resize chat" />
						</ChatPanel>
					</Root>,
				);
				for (const [testId, width] of [
					['sidenav', 320],
					['local-panel', 400],
					['chat', 400],
				] as const) {
					const slot = screen.getByTestId(testId);
					jest.spyOn(slot, 'getBoundingClientRect').mockReturnValue({
						...slot.getBoundingClientRect(),
						width,
					});
				}
				const slider = screen.getByRole('slider', { name: 'Resize chat', hidden: true });
				fireEvent.focus(slider);
				// Focus loads sizing asynchronously, as it does in the browser.
				await waitFor(() => expect(slider).toHaveAttribute('max', '720'));
				// Exact range-input values exercise the keyboard resizing contract.
				// eslint-disable-next-line testing-library/prefer-user-event
				fireEvent.change(slider, { target: { value: 800 } });
				await waitFor(() =>
					expect(screen.getByTestId('chat')).toHaveStyle({ '--n_cPnlW': '720px' }),
				);
				expect(screen.getByTestId('sidenav')).toHaveAttribute('data-visible', 'large');
				expect(onCollapse).not.toHaveBeenCalled();
			} finally {
				window.innerWidth = originalWidth;
				rootWidth.mockRestore();
				computedStyle.mockRestore();
			}
		});

		it.each([true, false])(
			'dismisses the older overlay (chat opens first: %s)',
			async (chatFirst) => {
				passGate('platform-dst-chat-panel-layout');
				const originalWidth = window.innerWidth;
				window.innerWidth = 600;
				const rootWidth = jest
					.spyOn(HTMLElement.prototype, 'clientWidth', 'get')
					.mockReturnValue(600);
				try {
					render(<OverlayOrderFixture />);
					const toggleNav = () =>
						userEvent.click(screen.getByRole('button', { name: /navigation/i }));
					const openChat = () => userEvent.click(screen.getByRole('button', { name: 'Open chat' }));
					if (chatFirst) {
						await openChat();
						await toggleNav();
						expect(screen.queryByText('chat content')).not.toBeInTheDocument();
						expect(screen.getByTestId('sidenav')).toHaveAttribute('data-visible', 'small');
					} else {
						await toggleNav();
						await openChat();
						expect(screen.getByText('chat content')).toBeInTheDocument();
						expect(screen.getByTestId('sidenav')).toHaveAttribute('data-visible', 'false');
					}
				} finally {
					window.innerWidth = originalWidth;
					rootWidth.mockRestore();
				}
			},
		);
		it('dismisses an expanded desktop nav when occupied slots force both it and chat to overlay', async () => {
			passGate('platform-dst-chat-panel-layout');
			const originalWidth = window.innerWidth;
			window.innerWidth = 1024;
			setMediaQuery('(min-width: 64rem)', { initial: true });
			jest.mocked(window.matchMedia).mockReturnValue(window.matchMedia('(min-width: 64rem)'));
			const rootWidth = jest
				.spyOn(HTMLElement.prototype, 'clientWidth', 'get')
				.mockReturnValue(1024);
			const originalComputedStyle = window.getComputedStyle;
			const computedStyle = jest.spyOn(window, 'getComputedStyle').mockImplementation((element) => {
				const style = originalComputedStyle(element);
				if (element.getAttribute('data-testid') === 'occupied-root') {
					Object.defineProperty(style, 'gridTemplateAreas', {
						value: '"ribbon side-nav main aside chat-panel"',
					});
				}
				if (element.getAttribute('data-testid') === 'occupied-aside') {
					Object.defineProperty(style, 'gridArea', { value: 'aside' });
				}
				return style;
			});
			const originalRect = HTMLElement.prototype.getBoundingClientRect;
			const rect = jest
				.spyOn(HTMLElement.prototype, 'getBoundingClientRect')
				.mockImplementation(function (this: HTMLElement) {
					const result = originalRect.call(this);
					return this.getAttribute('data-testid') === 'occupied-aside'
						? { ...result, width: 512 }
						: result;
				});
			const onCollapse = jest.fn();
			const onCloseChat = jest.fn();
			const fixture = (chatOpen: boolean) => (
				<Root testId="occupied-root" defaultSideNavCollapsed={false}>
					<SideNav testId="sidenav" onCollapse={onCollapse}>
						sidenav
					</SideNav>
					<Main>main</Main>
					<Aside testId="occupied-aside" defaultWidth={512}>
						aside
					</Aside>
					{chatOpen && <ChatPanel onClose={onCloseChat}>chat</ChatPanel>}
				</Root>
			);
			try {
				const { rerender } = render(fixture(false));
				expect(screen.getByTestId('sidenav')).toHaveAttribute('data-visible', 'large');
				rerender(fixture(true));
				// Custom occupied-track modes are calculated after sizing activates.
				fireEvent(window, new Event('resize'));
				await waitFor(() =>
					expect(screen.getByTestId('sidenav')).toHaveAttribute('data-visible', 'false'),
				);
				expect(onCollapse).toHaveBeenCalledTimes(1);
				expect(onCollapse).toHaveBeenCalledWith({ screen: 'desktop', trigger: 'programmatic' });
				expect(onCloseChat).not.toHaveBeenCalled();
			} finally {
				window.innerWidth = originalWidth;
				rootWidth.mockRestore();
				computedStyle.mockRestore();
				rect.mockRestore();
			}
		});

		it('should set the side nav to its default widths', async () => {
			failGate('platform-dst-chat-panel-layout');
			render(
				// Wrapping in Root to provide OpenLayerObserver context
				<Root>
					<SideNav testId="sidenav">sidenav</SideNav>
				</Root>,
			);

			// Not using `toHaveCompiledCss as it errors due to a CSS parsing bug for modern at-rules like `@starting-style`:
			// https://github.com/atlassian-labs/compiled/issues/1791
			// expect(screen.getByTestId('sidenav')).toHaveStyle({ width: 'min(90%,20pc)' }); // Compiled converts 320px to 20pc

			// This keeps the test reliable under jsdom while still validating sizing.
			expect(screen.getByTestId('sidenav')).toHaveStyle({
				'--n_sNvw': 'clamp(240px, 320px, 50vw)',
			});
		});

		it('should set the side nav default width to the provided value', () => {
			failGate('platform-dst-chat-panel-layout');
			render(
				// Wrapping in Root to provide OpenLayerObserver context
				<Root>
					<SideNav testId="sidenav" defaultWidth={450}>
						sidenav
					</SideNav>
				</Root>,
			);

			expect(screen.getByTestId('sidenav')).toHaveStyle({
				'--n_sNvw': 'clamp(240px, 450px, 50vw)',
			});
		});

		it('should resize through Main and the local panel spare width', async () => {
			passGate('platform-dst-chat-panel-layout');
			const defaultWindowWidth = window.innerWidth;
			window.innerWidth = 1440;
			setMediaQuery('(min-width: 64rem)', { initial: true });
			// Both Root's 40rem chat grid and SideNav's 64rem breakpoint match at this width.
			jest.mocked(window.matchMedia).mockReturnValue(window.matchMedia('(min-width: 64rem)'));
			const rootWidth = jest
				.spyOn(HTMLElement.prototype, 'clientWidth', 'get')
				.mockReturnValue(1100);
			const PanelSplitterProvider = jest.spyOn(panelSplitterProvider, 'PanelSplitterProvider');
			const computedStyle = mockInlineGridAreas();

			render(
				<Root>
					<SideNav testId="sidenav">sidenav</SideNav>
					<Main>
						<LocalPanelSizing />
					</Main>
				</Root>,
			);

			const rect = (width: number): DOMRect =>
				({
					width,
					height: 0,
					x: 0,
					y: 0,
					top: 0,
					right: width,
					bottom: 0,
					left: 0,
					toJSON() {},
				}) as DOMRect;
			jest.spyOn(screen.getByTestId('sidenav'), 'getBoundingClientRect').mockReturnValue(rect(320));
			jest.spyOn(screen.getByRole('main'), 'getBoundingClientRect').mockReturnValue(rect(780));
			jest
				.spyOn(screen.getByTestId('local-panel'), 'getBoundingClientRect')
				.mockReturnValue(rect(400));

			await userEvent.click(screen.getByRole('button', { name: 'Load sizing' }));
			await waitFor(() => {
				const [{ getResizeBounds }] = [...PanelSplitterProvider.mock.calls]
					.reverse()
					.find(([props]) => typeof props.getResizeBounds === 'function')!;
				expect(getResizeBounds()).toEqual({ min: '240px', max: '460px' });
			});

			PanelSplitterProvider.mockRestore();
			computedStyle.mockRestore();
			rootWidth.mockRestore();
			window.innerWidth = defaultWindowWidth;
		});
	});

	describe('onExpand', () => {
		it('should not call onExpand on initial render', async () => {
			const onExpand = jest.fn();

			setMediaQuery('(min-width: 64rem)', { initial: true });
			render(
				<Root>
					<TopNav>
						<TopNavStart
							sideNavToggleButton={
								<SideNavToggleButton
									collapseLabel="Collapse sidebar"
									expandLabel="Expand sidebar"
								/>
							}
						>
							{null}
						</TopNavStart>
					</TopNav>
					<SideNav testId="sidenav" onExpand={onExpand}>
						sidenav
					</SideNav>
				</Root>,
			);

			expect(onExpand).not.toHaveBeenCalled();
		});

		it('should call onExpand when the user expands the side nav on desktop', async () => {
			const user = userEvent.setup();
			const onExpand = jest.fn();

			setMediaQuery('(min-width: 64rem)', { initial: true });
			render(
				<Root>
					<TopNav>
						<TopNavStart
							sideNavToggleButton={
								<SideNavToggleButton
									collapseLabel="Collapse sidebar"
									expandLabel="Expand sidebar"
									defaultCollapsed
								/>
							}
						>
							{null}
						</TopNavStart>
					</TopNav>
					<SideNav testId="sidenav" onExpand={onExpand} defaultCollapsed>
						sidenav
					</SideNav>
				</Root>,
			);

			// Expand the side nav
			await user.click(
				screen.getByRole('button', {
					name: 'Expand sidebar',
				}),
			);
			expect(onExpand).toHaveBeenCalledTimes(1);
		});

		it('should not call onExpand when the user collapses the side nav', async () => {
			const user = userEvent.setup();
			const onExpand = jest.fn();

			setMediaQuery('(min-width: 64rem)', { initial: true });
			render(
				<Root>
					<TopNav>
						<TopNavStart
							sideNavToggleButton={
								<SideNavToggleButton
									collapseLabel="Collapse sidebar"
									expandLabel="Expand sidebar"
								/>
							}
						>
							{null}
						</TopNavStart>
					</TopNav>
					<SideNav testId="sidenav" onExpand={onExpand}>
						sidenav
					</SideNav>
				</Root>,
			);

			// Collapse the side nav
			await user.click(
				screen.getByRole('button', {
					name: 'Collapse sidebar',
				}),
			);
			expect(onExpand).not.toHaveBeenCalled();
		});

		it('should call onExpand with the correct screen type', async () => {
			const user = userEvent.setup();
			const onExpand = jest.fn();

			setMediaQuery('(min-width: 64rem)', { initial: false });
			render(
				<Root>
					<TopNav>
						<TopNavStart
							sideNavToggleButton={
								<SideNavToggleButton
									collapseLabel="Collapse sidebar"
									expandLabel="Expand sidebar"
								/>
							}
						>
							{null}
						</TopNavStart>
					</TopNav>
					<SideNav testId="sidenav" onExpand={onExpand}>
						sidenav
					</SideNav>
				</Root>,
			);

			expect(onExpand).not.toHaveBeenCalled();

			// Expand the side nav
			await user.click(
				screen.getByRole('button', {
					name: 'Expand sidebar',
				}),
			);
			expect(onExpand).toHaveBeenCalledTimes(1);
			expect(onExpand).toHaveBeenCalledWith({ screen: 'mobile', trigger: 'toggle-button' });
		});

		it('should call onExpand when it is forcibly expanded for desktop', async () => {
			const user = userEvent.setup();
			const onExpand = jest.fn();

			const matches = setMediaQuery('(min-width: 64rem)', { initial: false });
			render(
				<Root>
					<TopNav>
						<TopNavStart
							sideNavToggleButton={
								<SideNavToggleButton
									collapseLabel="Collapse sidebar"
									expandLabel="Expand sidebar"
									defaultCollapsed
								/>
							}
						>
							{null}
						</TopNavStart>
					</TopNav>
					<SideNav testId="sidenav" onExpand={onExpand} defaultCollapsed>
						sidenav
					</SideNav>
				</Root>,
			);

			// Expand the side nav
			await user.click(
				screen.getByRole('button', {
					name: 'Expand sidebar',
				}),
			);

			onExpand.mockReset();

			// Change back to desktop
			act(() => matches(true));
			expect(onExpand).toHaveBeenCalledTimes(1);
			expect(onExpand).toHaveBeenCalledWith({ screen: 'desktop', trigger: 'screen-resize' });
		});

		describe('onExpand', () => {
			it('should call onExpand with the correct screen and trigger type', async () => {
				const user = userEvent.setup();
				const onExpand = jest.fn();

				setMediaQuery('(min-width: 64rem)', { initial: false });
				render(
					<Root>
						<TopNav>
							<TopNavStart
								sideNavToggleButton={
									<SideNavToggleButton
										collapseLabel="Collapse sidebar"
										expandLabel="Expand sidebar"
									/>
								}
							>
								{null}
							</TopNavStart>
						</TopNav>
						<SideNav testId="sidenav" onExpand={onExpand}>
							sidenav
						</SideNav>
					</Root>,
				);

				expect(onExpand).not.toHaveBeenCalled();

				// Expand the side nav
				await user.click(
					screen.getByRole('button', {
						name: 'Expand sidebar',
					}),
				);
				expect(onExpand).toHaveBeenCalledTimes(1);
				expect(onExpand).toHaveBeenCalledWith({ screen: 'mobile', trigger: 'toggle-button' });
			});

			it('should call onExpand when it is forcibly expanded for desktop', async () => {
				const user = userEvent.setup();
				const onExpand = jest.fn();

				const matches = setMediaQuery('(min-width: 64rem)', { initial: false });
				render(
					<Root>
						<TopNav>
							<TopNavStart
								sideNavToggleButton={
									<SideNavToggleButton
										collapseLabel="Collapse sidebar"
										expandLabel="Expand sidebar"
										defaultCollapsed
									/>
								}
							>
								{null}
							</TopNavStart>
						</TopNav>
						<SideNav testId="sidenav" onExpand={onExpand} defaultCollapsed>
							sidenav
						</SideNav>
					</Root>,
				);

				// Expand the side nav
				await user.click(
					screen.getByRole('button', {
						name: 'Expand sidebar',
					}),
				);

				onExpand.mockReset();

				// Change back to desktop
				act(() => matches(true));
				expect(onExpand).toHaveBeenCalledTimes(1);
				expect(onExpand).toHaveBeenCalledWith({ screen: 'desktop', trigger: 'screen-resize' });
			});

			it('should set trigger to "programmatic" when expanding the side nav using useToggleSideNav without specifying a trigger', async () => {
				const user = userEvent.setup();
				const onExpand = jest.fn();
				setMediaQuery('(min-width: 64rem)', { initial: true });

				function CustomToggle() {
					const toggleSideNav = useToggleSideNav();
					return (
						<button type="button" onClick={toggleSideNav}>
							Custom Toggle
						</button>
					);
				}

				render(
					<Root>
						<TopNav>
							<TopNavStart sideNavToggleButton={<CustomToggle />}>{null}</TopNavStart>
						</TopNav>
						<SideNav onExpand={onExpand} defaultCollapsed>
							Content
						</SideNav>
					</Root>,
				);

				// Use toggle without specifying trigger
				await user.click(screen.getByRole('button', { name: 'Custom Toggle' }));

				expect(onExpand).toHaveBeenCalledWith({
					screen: 'desktop',
					trigger: 'programmatic',
				});
			});
		});
	});

	describe('onCollapse', () => {
		it('should not call onCollapse on initial render', async () => {
			const onCollapse = jest.fn();

			setMediaQuery('(min-width: 64rem)', { initial: true });
			render(
				<Root>
					<TopNav>
						<TopNavStart
							sideNavToggleButton={
								<SideNavToggleButton
									collapseLabel="Collapse sidebar"
									expandLabel="Expand sidebar"
									defaultCollapsed
								/>
							}
						>
							{null}
						</TopNavStart>
					</TopNav>
					<SideNav testId="sidenav" onCollapse={onCollapse} defaultCollapsed>
						sidenav
					</SideNav>
				</Root>,
			);

			expect(onCollapse).not.toHaveBeenCalled();
		});

		it('should call onCollapse when the user collapses the side nav on desktop', async () => {
			const user = userEvent.setup();
			const onCollapse = jest.fn();

			setMediaQuery('(min-width: 64rem)', { initial: true });
			render(
				<Root>
					<TopNav>
						<TopNavStart
							sideNavToggleButton={
								<SideNavToggleButton
									collapseLabel="Collapse sidebar"
									expandLabel="Expand sidebar"
								/>
							}
						>
							{null}
						</TopNavStart>
					</TopNav>
					<SideNav testId="sidenav" onCollapse={onCollapse}>
						sidenav
					</SideNav>
				</Root>,
			);

			// Collapse the side nav
			await user.click(
				screen.getByRole('button', {
					name: 'Collapse sidebar',
				}),
			);
			expect(onCollapse).toHaveBeenCalledTimes(1);
		});

		it('should not call onCollapse when the user expands the side nav', async () => {
			const user = userEvent.setup();
			const onCollapse = jest.fn();

			setMediaQuery('(min-width: 64rem)', { initial: true });
			render(
				<Root>
					<TopNav>
						<TopNavStart
							sideNavToggleButton={
								<SideNavToggleButton
									collapseLabel="Collapse sidebar"
									expandLabel="Expand sidebar"
									defaultCollapsed
								/>
							}
						>
							{null}
						</TopNavStart>
					</TopNav>
					<SideNav testId="sidenav" onCollapse={onCollapse} defaultCollapsed>
						sidenav
					</SideNav>
				</Root>,
			);

			// Expand the side nav
			await user.click(
				screen.getByRole('button', {
					name: 'Expand sidebar',
				}),
			);
			expect(onCollapse).toHaveBeenCalledTimes(0);
		});

		it('should call onCollapse with the correct screen type', async () => {
			const user = userEvent.setup();
			const onCollapse = jest.fn();

			setMediaQuery('(min-width: 64rem)', { initial: false });
			render(
				<Root>
					<TopNav>
						<TopNavStart
							sideNavToggleButton={
								<SideNavToggleButton
									collapseLabel="Collapse sidebar"
									expandLabel="Expand sidebar"
								/>
							}
						>
							{null}
						</TopNavStart>
					</TopNav>
					<SideNav testId="sidenav" onCollapse={onCollapse}>
						sidenav
					</SideNav>
				</Root>,
			);

			expect(onCollapse).not.toHaveBeenCalled();

			// Expand the side nav
			await user.click(
				screen.getByRole('button', {
					name: 'Expand sidebar',
				}),
			);

			// Collapse the side nav
			await user.click(
				screen.getByRole('button', {
					name: 'Collapse sidebar',
				}),
			);
			expect(onCollapse).toHaveBeenCalledTimes(1);
			expect(onCollapse).toHaveBeenCalledWith({ screen: 'mobile', trigger: 'toggle-button' });
		});

		it('should not call onCollapse when transitioning to mobile', async () => {
			const onCollapse = jest.fn();

			const matches = setMediaQuery('(min-width: 64rem)', { initial: true });
			render(
				<Root>
					<TopNav>
						<TopNavStart
							sideNavToggleButton={
								<SideNavToggleButton
									collapseLabel="Collapse sidebar"
									expandLabel="Expand sidebar"
								/>
							}
						>
							{null}
						</TopNavStart>
					</TopNav>
					<SideNav testId="sidenav" onCollapse={onCollapse}>
						sidenav
					</SideNav>
				</Root>,
			);

			act(() => matches(false));

			expect(onCollapse).toHaveBeenCalledTimes(0);
		});

		describe('onCollapse', () => {
			it('should call onCollapse with the correct screen and trigger type', async () => {
				const user = userEvent.setup();
				const onCollapse = jest.fn();

				setMediaQuery('(min-width: 64rem)', { initial: false });
				render(
					<Root>
						<TopNav>
							<TopNavStart
								sideNavToggleButton={
									<SideNavToggleButton
										collapseLabel="Collapse sidebar"
										expandLabel="Expand sidebar"
									/>
								}
							>
								{null}
							</TopNavStart>
						</TopNav>
						<SideNav testId="sidenav" onCollapse={onCollapse}>
							sidenav
						</SideNav>
					</Root>,
				);

				expect(onCollapse).not.toHaveBeenCalled();

				// Expand the side nav
				await user.click(
					screen.getByRole('button', {
						name: 'Expand sidebar',
					}),
				);

				// Collapse the side nav
				await user.click(
					screen.getByRole('button', {
						name: 'Collapse sidebar',
					}),
				);
				expect(onCollapse).toHaveBeenCalledTimes(1);
				expect(onCollapse).toHaveBeenCalledWith({ screen: 'mobile', trigger: 'toggle-button' });
			});

			it('should set trigger to "programmatic" when collapsing the side nav using useToggleSideNav without specifying a trigger', async () => {
				const user = userEvent.setup();
				const onCollapse = jest.fn();
				setMediaQuery('(min-width: 64rem)', { initial: true });

				function CustomToggle() {
					const toggleSideNav = useToggleSideNav();
					return (
						<button type="button" onClick={toggleSideNav}>
							Custom Toggle
						</button>
					);
				}

				render(
					<Root>
						<TopNav>
							<TopNavStart sideNavToggleButton={<CustomToggle />}>{null}</TopNavStart>
						</TopNav>
						<SideNav onCollapse={onCollapse}>Content</SideNav>
					</Root>,
				);

				// Use toggle without specifying trigger
				await user.click(screen.getByRole('button', { name: 'Custom Toggle' }));

				expect(onCollapse).toHaveBeenCalledWith({
					screen: 'desktop',
					trigger: 'programmatic',
				});
			});
		});
	});

	describe('onPeekStart', () => {
		beforeEach(() => {
			jest.useFakeTimers();
		});

		afterEach(() => {
			jest.runOnlyPendingTimers();
			jest.useRealTimers();
		});

		it('should be called after a delay when the flyout is triggered', async () => {
			const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
			const onPeekStart = jest.fn();
			setMediaQuery('(min-width: 64rem)', { initial: true });

			render(
				<Root>
					<TopNav>
						<TopNavStart
							sideNavToggleButton={
								<SideNavToggleButton
									collapseLabel="Collapse sidebar"
									expandLabel="Expand sidebar"
									defaultCollapsed
								/>
							}
						>
							<div data-testid="outside-click-target">outside click target</div>
						</TopNavStart>
					</TopNav>
					<SideNav testId="sidenav" onPeekStart={onPeekStart} defaultCollapsed>
						sidenav
					</SideNav>
				</Root>,
			);

			// Trigger the flyout
			await user.hover(screen.getByRole('button', { name: 'Expand sidebar' }));
			expect(screen.getByTestId('sidenav')).toHaveAttribute('data-visible', 'flyout');

			// Advance to right before the expected delay
			await jest.advanceTimersByTimeAsync(onPeekStartDelayMs - 1);
			expect(onPeekStart).toHaveBeenCalledTimes(0);

			// Ensure it's only called after expected delay
			await jest.advanceTimersByTimeAsync(1);
			expect(onPeekStart).toHaveBeenCalledTimes(1);
		});

		it('should not be called multiple times during the same flyout', async () => {
			const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
			const onPeekStart = jest.fn();
			setMediaQuery('(min-width: 64rem)', { initial: true });

			render(
				<Root>
					<TopNav>
						<TopNavStart
							sideNavToggleButton={
								<SideNavToggleButton
									collapseLabel="Collapse sidebar"
									expandLabel="Expand sidebar"
									defaultCollapsed
								/>
							}
						>
							<div data-testid="outside-click-target">outside click target</div>
						</TopNavStart>
					</TopNav>
					<SideNav testId="sidenav" onPeekStart={onPeekStart} defaultCollapsed>
						sidenav
					</SideNav>
				</Root>,
			);

			// Trigger the flyout
			await user.hover(screen.getByRole('button', { name: 'Expand sidebar' }));
			await jest.advanceTimersByTimeAsync(onPeekStartDelayMs);
			expect(screen.getByTestId('sidenav')).toHaveAttribute('data-visible', 'flyout');
			expect(onPeekStart).toHaveBeenCalledTimes(1);

			// Hover the side nav
			await user.hover(screen.getByTestId('sidenav'));
			// Simulate hovering for 500ms
			await jest.advanceTimersByTimeAsync(onPeekStartDelayMs);
			expect(onPeekStart).toHaveBeenCalledTimes(1);
		});

		it('should not be called when expanding without intent to peek', async () => {
			const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
			const onPeekStart = jest.fn();
			setMediaQuery('(min-width: 64rem)', { initial: true });

			render(
				<Root>
					<TopNav>
						<TopNavStart
							sideNavToggleButton={
								<SideNavToggleButton
									collapseLabel="Collapse sidebar"
									expandLabel="Expand sidebar"
									defaultCollapsed
								/>
							}
						>
							<div data-testid="outside-click-target">outside click target</div>
						</TopNavStart>
					</TopNav>
					<SideNav testId="sidenav" onPeekStart={onPeekStart} defaultCollapsed>
						sidenav
					</SideNav>
				</Root>,
			);

			// Expand the side nav
			// No simulated hover time, just an immediate click
			await user.click(screen.getByRole('button', { name: 'Expand sidebar' }));
			expect(screen.getByTestId('sidenav')).toHaveAttribute('data-visible', 'large');
			await jest.advanceTimersByTimeAsync(onPeekStartDelayMs);
			expect(onPeekStart).not.toHaveBeenCalled();
		});

		it('should not be called when hovering without intent to peek', async () => {
			const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
			const onPeekStart = jest.fn();
			setMediaQuery('(min-width: 64rem)', { initial: true });

			render(
				<Root>
					<TopNav>
						<TopNavStart
							sideNavToggleButton={
								<SideNavToggleButton
									collapseLabel="Collapse sidebar"
									expandLabel="Expand sidebar"
									defaultCollapsed
								/>
							}
						>
							<div data-testid="outside-click-target">outside click target</div>
						</TopNavStart>
					</TopNav>
					<SideNav testId="sidenav" onPeekStart={onPeekStart} defaultCollapsed>
						sidenav
					</SideNav>
					<Main testId="main">main</Main>
				</Root>,
			);

			// Trigger flyout briefly
			await user.hover(screen.getByRole('button', { name: 'Expand sidebar' }));
			expect(screen.getByTestId('sidenav')).toHaveAttribute('data-visible', 'flyout');

			// Leave flyout before 500ms
			await user.hover(screen.getByTestId('main'));
			await jest.advanceTimersByTimeAsync(onPeekStartDelayMs);
			expect(screen.getByTestId('sidenav')).toHaveAttribute('data-visible', 'false');
			expect(onPeekStart).not.toHaveBeenCalled();
		});

		it('should not be called after unmounting', async () => {
			const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
			const onPeekStart = jest.fn();
			setMediaQuery('(min-width: 64rem)', { initial: true });

			const { unmount } = render(
				<Root>
					<TopNav>
						<TopNavStart
							sideNavToggleButton={
								<SideNavToggleButton
									collapseLabel="Collapse sidebar"
									expandLabel="Expand sidebar"
									defaultCollapsed
								/>
							}
						>
							<div data-testid="outside-click-target">outside click target</div>
						</TopNavStart>
					</TopNav>
					<SideNav testId="sidenav" onPeekStart={onPeekStart} defaultCollapsed>
						sidenav
					</SideNav>
					<Main testId="main">main</Main>
				</Root>,
			);

			// Trigger flyout
			await user.hover(screen.getByRole('button', { name: 'Expand sidebar' }));
			expect(screen.getByTestId('sidenav')).toHaveAttribute('data-visible', 'flyout');

			unmount();

			await jest.advanceTimersByTimeAsync(onPeekStartDelayMs);
			expect(onPeekStart).not.toHaveBeenCalled();
		});
	});

	describe('onPeekEnd', () => {
		beforeEach(() => {
			jest.useFakeTimers();
		});

		afterEach(() => {
			jest.runOnlyPendingTimers();
			jest.useRealTimers();
		});

		it('should be called when the flyout is closed due to pointer leaving toggle button', async () => {
			const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
			const onPeekEnd = jest.fn();
			setMediaQuery('(min-width: 64rem)', { initial: true });

			render(
				<Root>
					<TopNav>
						<TopNavStart
							sideNavToggleButton={
								<SideNavToggleButton
									collapseLabel="Collapse sidebar"
									expandLabel="Expand sidebar"
									defaultCollapsed
								/>
							}
						>
							<div data-testid="outside-click-target">outside click target</div>
						</TopNavStart>
					</TopNav>
					<SideNav testId="sidenav" onPeekEnd={onPeekEnd} defaultCollapsed>
						sidenav
					</SideNav>
					<Main testId="main">main</Main>
				</Root>,
			);

			// Trigger the flyout
			await user.hover(screen.getByRole('button', { name: 'Expand sidebar' }));
			await jest.advanceTimersByTimeAsync(onPeekStartDelayMs);
			expect(screen.getByTestId('sidenav')).toHaveAttribute('data-visible', 'flyout');
			expect(onPeekEnd).toHaveBeenCalledTimes(0);

			// Hover over main until the flyout closes
			await user.hover(screen.getByTestId('main'));
			await waitFor(() =>
				expect(screen.getByTestId('sidenav')).toHaveAttribute('data-visible', 'false'),
			);
			expect(onPeekEnd).toHaveBeenCalledTimes(1);
			expect(onPeekEnd).toHaveBeenCalledWith({ trigger: 'mouse-leave' });
		});

		it('should be called when the flyout is closed due to the sidenav expanding', async () => {
			const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });

			const onPeekEnd = jest.fn();
			setMediaQuery('(min-width: 64rem)', { initial: true });

			render(
				<Root>
					<TopNav>
						<TopNavStart
							sideNavToggleButton={
								<SideNavToggleButton
									collapseLabel="Collapse sidebar"
									expandLabel="Expand sidebar"
									defaultCollapsed
								/>
							}
						>
							<div data-testid="outside-click-target">outside click target</div>
						</TopNavStart>
					</TopNav>
					<SideNav testId="sidenav" onPeekEnd={onPeekEnd} defaultCollapsed>
						sidenav
					</SideNav>
					<Main testId="main">main</Main>
				</Root>,
			);

			// Trigger the flyout
			await user.hover(screen.getByRole('button', { name: 'Expand sidebar' }));
			await jest.advanceTimersByTimeAsync(onPeekStartDelayMs);
			expect(screen.getByTestId('sidenav')).toHaveAttribute('data-visible', 'flyout');
			expect(onPeekEnd).toHaveBeenCalledTimes(0);

			// Expand the sidenav
			await user.click(screen.getByRole('button', { name: 'Expand sidebar' }));
			await waitFor(() =>
				expect(screen.getByTestId('sidenav')).toHaveAttribute('data-visible', 'large'),
			);
			expect(onPeekEnd).toHaveBeenCalledTimes(1);
			expect(onPeekEnd).toHaveBeenCalledWith({ trigger: 'side-nav-expand' });
		});

		it('should not be called when expanding without intent to peek', async () => {
			const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
			const onPeekEnd = jest.fn();
			setMediaQuery('(min-width: 64rem)', { initial: true });

			render(
				<Root>
					<TopNav>
						<TopNavStart
							sideNavToggleButton={
								<SideNavToggleButton
									collapseLabel="Collapse sidebar"
									expandLabel="Expand sidebar"
									defaultCollapsed
								/>
							}
						>
							<div data-testid="outside-click-target">outside click target</div>
						</TopNavStart>
					</TopNav>
					<SideNav testId="sidenav" onPeekEnd={onPeekEnd} defaultCollapsed>
						sidenav
					</SideNav>
					<Main testId="main">main</Main>
				</Root>,
			);

			// Expand the sidenav
			await user.click(screen.getByRole('button', { name: 'Expand sidebar' }));
			expect(onPeekEnd).not.toHaveBeenCalled();
		});

		it('should not be called when collapsing the side nav', async () => {
			const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
			const onPeekEnd = jest.fn();
			setMediaQuery('(min-width: 64rem)', { initial: true });

			render(
				<Root>
					<TopNav>
						<TopNavStart
							sideNavToggleButton={
								<SideNavToggleButton
									collapseLabel="Collapse sidebar"
									expandLabel="Expand sidebar"
								/>
							}
						>
							<div data-testid="outside-click-target">outside click target</div>
						</TopNavStart>
					</TopNav>
					<SideNav testId="sidenav" onPeekEnd={onPeekEnd}>
						sidenav
					</SideNav>
					<Main testId="main">main</Main>
				</Root>,
			);

			// Trigger the flyout
			await user.click(screen.getByRole('button', { name: 'Collapse sidebar' }));
			expect(onPeekEnd).not.toHaveBeenCalled();
		});
	});

	describe('on click outside', () => {
		it('should collapse the side nav when the user clicks outside of the side nav on small viewports', async () => {
			const user = userEvent.setup();
			const onCollapse = jest.fn();
			setMediaQuery('(min-width: 64rem)', { initial: false });

			render(
				<Root>
					<TopNav>
						<TopNavStart
							sideNavToggleButton={
								<SideNavToggleButton
									collapseLabel="Collapse sidebar"
									expandLabel="Expand sidebar"
									defaultCollapsed
								/>
							}
						>
							<div data-testid="outside-click-target">outside click target</div>
						</TopNavStart>
					</TopNav>
					<SideNav testId="sidenav" onCollapse={onCollapse}>
						sidenav
					</SideNav>
				</Root>,
			);

			await user.click(screen.getByRole('button', { name: 'Expand sidebar' }));
			expect(screen.getByTestId('sidenav')).toHaveAttribute('data-visible', 'small,large');

			await user.click(screen.getByTestId('outside-click-target'));
			expect(screen.getByTestId('sidenav')).toHaveAttribute('data-visible', 'large');
			expect(onCollapse).toHaveBeenCalledTimes(1);
			expect(onCollapse).toHaveBeenCalledWith({
				screen: 'mobile',
				trigger: 'click-outside-on-mobile',
			});
		});

		describe('onCollapse', () => {
			it('should collapse the side nav when the user clicks outside of the side nav on small viewports', async () => {
				const user = userEvent.setup();
				const onCollapse = jest.fn();
				setMediaQuery('(min-width: 64rem)', { initial: false });

				render(
					<Root>
						<TopNav>
							<TopNavStart
								sideNavToggleButton={
									<SideNavToggleButton
										collapseLabel="Collapse sidebar"
										expandLabel="Expand sidebar"
										defaultCollapsed
									/>
								}
							>
								<div data-testid="outside-click-target">outside click target</div>
							</TopNavStart>
						</TopNav>
						<SideNav testId="sidenav" onCollapse={onCollapse}>
							sidenav
						</SideNav>
					</Root>,
				);

				await user.click(screen.getByRole('button', { name: 'Expand sidebar' }));
				expect(screen.getByTestId('sidenav')).toHaveAttribute('data-visible', 'small,large');

				await user.click(screen.getByTestId('outside-click-target'));
				expect(screen.getByTestId('sidenav')).toHaveAttribute('data-visible', 'large');
				expect(onCollapse).toHaveBeenCalledTimes(1);
				expect(onCollapse).toHaveBeenCalledWith({
					screen: 'mobile',
					trigger: 'click-outside-on-mobile',
				});
			});
		});
	});

	describe('post-SSR desktop visibility state sync', () => {
		it('should only set desktop visibility state once after SSR hydration only, regardless of changes to defaultCollapsed prop', () => {
			const setSideNavStateMock = jest.fn();

			const MockProvider = ({
				sideNavState,
				children,
			}: {
				sideNavState: SideNavState | null;
				children: React.ReactNode;
			}) => (
				// 	Wrapping in Root to provide open layer observer context
				<Root>
					{/* Overriding visibility context to mock the values */}
					<SideNavVisibilityState.Provider value={sideNavState}>
						<SetSideNavVisibilityState.Provider value={setSideNavStateMock}>
							{children}
						</SetSideNavVisibilityState.Provider>
					</SideNavVisibilityState.Provider>
				</Root>
			);
			const { rerender } = render(
				<MockProvider sideNavState={null}>
					<SideNav defaultCollapsed={false}>sidenav</SideNav>
				</MockProvider>,
			);

			expect(setSideNavStateMock).toHaveBeenCalledTimes(1);
			// Should be visible by default, as `defaultCollapsed` was false
			expect(setSideNavStateMock).toHaveBeenCalledWith({
				desktop: 'expanded',
				mobile: 'collapsed',
				flyout: 'closed',
				lastTrigger: null,
			});

			// Rerender with `defaultCollapsed` now flipped to `true`
			rerender(
				<MockProvider
					sideNavState={{
						desktop: 'expanded',
						mobile: 'collapsed',
						flyout: 'closed',
						lastTrigger: null,
					}}
				>
					<SideNav defaultCollapsed={true}>sidenav</SideNav>
				</MockProvider>,
			);

			// Should not have been called again
			expect(setSideNavStateMock).toHaveBeenCalledTimes(1);
		});

		it('should only sync desktop visibility state once after SSR hydration only, regardless of side nav state changing', async () => {
			const user = userEvent.setup();
			setMediaQuery('(min-width: 64rem)', { initial: true });
			const setSideNavStateMock = jest.fn();

			const MockProvider = ({
				sideNavState,
				children,
			}: {
				sideNavState: SideNavState | null;
				children: React.ReactNode;
			}) => (
				// 	Wrapping in Root to provide open layer observer context
				<Root>
					{/* Overriding visibility context to mock the values */}
					<SideNavVisibilityState.Provider value={sideNavState}>
						<SetSideNavVisibilityState.Provider value={setSideNavStateMock}>
							{children}
						</SetSideNavVisibilityState.Provider>
					</SideNavVisibilityState.Provider>
				</Root>
			);

			render(
				<MockProvider sideNavState={null}>
					<TopNav>
						<TopNavStart
							sideNavToggleButton={
								<SideNavToggleButton
									collapseLabel="Collapse sidebar"
									expandLabel="Expand sidebar"
									defaultCollapsed={false}
								/>
							}
						>
							{null}
						</TopNavStart>
					</TopNav>
					<SideNav defaultCollapsed={false}>sidenav</SideNav>
				</MockProvider>,
			);

			expect(setSideNavStateMock).toHaveBeenCalledTimes(1);
			// Should be visible by default, as `defaultCollapsed` was false
			expect(setSideNavStateMock).toHaveBeenCalledWith({
				desktop: 'expanded',
				mobile: 'collapsed',
				flyout: 'closed',
				lastTrigger: null,
			});

			await user.click(
				screen.getByRole('button', {
					name: 'Collapse sidebar',
				}),
			);

			// Should have been called only one more time - by the toggle button click
			expect(setSideNavStateMock).toHaveBeenCalledTimes(2);
		});
	});

	describe('SSR', () => {
		function renderHtml(element: React.ReactNode) {
			return render(<div dangerouslySetInnerHTML={{ __html: renderToString(element) }} />);
		}

		it('should use the root collapse state for the initial render', () => {
			// Intentionally using opposite values on Root and SideNav
			// to demonstrate that only the root value is used
			const { unmount } = renderHtml(
				<Root defaultSideNavCollapsed={true}>
					<SideNav defaultCollapsed={false} testId="side-nav">
						sidenav
					</SideNav>
				</Root>,
			);

			expect(screen.getByTestId('side-nav')).toHaveAttribute('data-visible', 'false');

			unmount();

			// Intentionally using opposite values on Root and SideNav
			// to demonstrate that only the root value is used
			renderHtml(
				<Root defaultSideNavCollapsed={false}>
					<SideNav defaultCollapsed={true} testId="side-nav">
						sidenav
					</SideNav>
				</Root>,
			);

			expect(screen.getByTestId('side-nav')).not.toHaveAttribute('data-visible', 'false');
		});

		it('should use the root collapse state post-SSR', () => {
			render(
				<Root defaultSideNavCollapsed={true}>
					<SideNav defaultCollapsed={false} testId="side-nav">
						sidenav
					</SideNav>
				</Root>,
			);

			expect(screen.getByTestId('side-nav')).toHaveAttribute('data-visible', 'false');
		});

		it('should not sync state post-SSR when default state is provided to Root', () => {
			const setSideNavStateMock = jest.fn();

			render(
				<Root defaultSideNavCollapsed>
					<SetSideNavVisibilityState.Provider value={setSideNavStateMock}>
						<SideNav testId="side-nav">sidenav</SideNav>
					</SetSideNavVisibilityState.Provider>
				</Root>,
			);

			expect(setSideNavStateMock).not.toHaveBeenCalled();
		});
	});

	it.each([true, false])(
		'lets motion own grid placement before lazy sizing loads (motion %s)',
		(motionEnabled) => {
			passGate('platform-dst-chat-panel-layout');
			if (motionEnabled) {
				passGate('platform-dst-motion-uplift-sidenav');
			} else {
				failGate('platform-dst-motion-uplift-sidenav');
			}
			render(
				<Root>
					<SideNav testId="side-nav">Navigation</SideNav>
				</Root>,
			);
			const nav = screen.getByTestId('side-nav');
			// The CSS-first sizing rules must keep their width allocation, but their ID
			// selector must not pin the nav to a track while its exit is still playing.
			// eslint-disable-next-line testing-library/no-node-access -- Inspect CSS specificity; JSDOM cannot measure the grid track.
			const allocationCss = Array.from(nav.querySelectorAll('style'))
				.map((style) => style.textContent)
				.join('');
			expect(allocationCss).toContain('width: max(');
			expect(allocationCss).toContain('var(--n_fitNav, 0px)');
			if (motionEnabled) {
				expect(allocationCss).not.toContain('grid-area: side-nav');
			} else {
				expect(allocationCss).toContain('grid-area: side-nav');
			}
		},
	);

	describe('mobile grid-area', () => {
		// The declaration Compiled emits for `gridArea: 'main / aside / aside / aside'`.
		const MOBILE_GRID_AREA = 'grid-area:main/aside/aside/aside';
		// The media query used to scope that declaration to below the desktop breakpoint
		// (the exact inverse of the desktop `@media (min-width: 64rem)` rule).
		const BELOW_DESKTOP_MEDIA = '@media not (min-width:64rem)';

		/**
		 * The mobile grid-area must never be applied as an unscoped rule, otherwise it competes with
		 * the desktop rule on insertion order alone — the crux of MAGMA-4606. So we read the class
		 * list off the rendered nav, find the one class that owns the mobile grid-area declaration,
		 * and check that class is scoped below the desktop breakpoint.
		 */
		it('should be scoped below the desktop breakpoint', () => {
			// `renderToString` returns an HTML string, not a Testing Library render result, so the
			// `view`/`utils` naming convention does not apply here.
			// eslint-disable-next-line testing-library/render-result-naming-convention
			const markup = renderToString(
				<Root>
					<SideNav testId="side-nav">sidenav</SideNav>
				</Root>,
			);

			const navClasses = (
				markup.match(/data-testid="side-nav"[^>]*class="([^"]*)"/)?.[1] ?? ''
			).split(' ');
			// The single class applied to the nav whose atomic rule sets the mobile grid area.
			const mobileGridAreaClass = navClasses.find((className) =>
				markup.includes(`.${className}{${MOBILE_GRID_AREA}}`),
			);

			expect(mobileGridAreaClass).toBeDefined();
			expect(markup).toContain(
				`${BELOW_DESKTOP_MEDIA}{.${mobileGridAreaClass}{${MOBILE_GRID_AREA}}`,
			);
		});
	});

	it('should still use the legacy API if no default state is provided to Root', () => {
		render(
			<Root>
				<SideNav defaultCollapsed testId="side-nav">
					sidenav
				</SideNav>
			</Root>,
		);

		expect(screen.getByTestId('side-nav')).toHaveAttribute('data-visible', 'false');
	});
});
