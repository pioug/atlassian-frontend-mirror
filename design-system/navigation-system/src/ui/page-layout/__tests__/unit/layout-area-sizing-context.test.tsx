import React from 'react';

import { passGate, failGate } from '@atlassian/feature-flags-test-utils/mock-gates';
import { act } from '@atlassian/testing-library/act';
import { render as renderWithoutStrictMode } from '@atlassian/testing-library/render';
import { screen } from '@atlassian/testing-library/screen';
import { waitFor } from '@atlassian/testing-library/wait-for';

import { calculateLayoutAreaStates } from '../../calculate-layout-area-states';
import * as layoutAllocation from '../../calculate-layout-area-states';
import type { LayoutArea } from '../../layout-area-sizing-context';
import { LayoutAreaSizingProvider as DeferredLayoutAreaSizingProvider } from '../../layout-area-sizing-provider';
import { LayoutAreaSizingRuntime as LayoutAreaSizingProvider } from '../../layout-area-sizing-runtime';
import { useLayoutAreaSizing } from '../../use-layout-area-sizing';
import { useLayoutMainSizing } from '../../use-layout-main-sizing';

const openAreas = {
	'side-nav': { defaultWidth: 320, minWidth: 240, isOpen: true },
	panel: { defaultWidth: 400, compactDefaultWidth: 320, minWidth: 320, isOpen: true },
	'chat-panel': { defaultWidth: 400, compactDefaultWidth: 320, minWidth: 320, isOpen: true },
} as const;

function calculate(
	viewportWidth: number,
	areas: Parameters<typeof calculateLayoutAreaStates>[0]['areas'] = openAreas,
) {
	return calculateLayoutAreaStates({
		viewportWidth,
		isChatPanelOverlay: viewportWidth < 640,
		isSideNavOverlay: viewportWidth < 1024,
		mainMinWidth: 320,
		areas,
	});
}

describe('layout area allocation', () => {
	it.each(['side-nav', 'panel', 'chat-panel'] as const)(
		'keeps %s overlay while resizing without reallocating inline siblings',
		(area) => {
			const result = calculateLayoutAreaStates({
				viewportWidth: 1300,
				isChatPanelOverlay: false,
				isSideNavOverlay: false,
				mainMinWidth: 320,
				areas: {
					...openAreas,
					[area]: { ...openAreas[area], liveResize: { mode: 'overlay', width: 450 } },
				},
				resizeSession: {
					area,
					baselineWidths: {
						'side-nav': area === 'side-nav' ? undefined : 320,
						panel: area === 'panel' ? undefined : 400,
						'chat-panel': area === 'chat-panel' ? undefined : 400,
					},
					overlayModes: {
						'side-nav': area === 'side-nav' ? 'overlay' : 'inline',
						panel: area === 'panel' ? 'overlay' : 'inline',
						'chat-panel': area === 'chat-panel' ? 'overlay' : 'inline',
					},
				},
			});
			for (const name of ['side-nav', 'panel', 'chat-panel'] as const) {
				expect(result[name]).toMatchObject({
					mode: name === area ? 'overlay' : 'inline',
					width: name === area ? 450 : openAreas[name].defaultWidth,
				});
			}
		},
	);

	it.each([641, 800])(
		'does not collapse SideNav for a request beyond the panel maximum: %s',
		(target) => {
			const result = calculateLayoutAreaStates({
				viewportWidth: 1600,
				isChatPanelOverlay: false,
				isSideNavOverlay: false,
				mainMinWidth: 320,
				areas: {
					...openAreas,
					panel: {
						...openAreas.panel,
						maxWidth: 500,
						liveResize: { mode: 'inline', width: target },
					},
				},
				resizeSession: {
					area: 'panel',
					baselineWidths: { 'side-nav': 320, panel: 400, 'chat-panel': 400 },
				},
			});
			expect(result).toMatchObject({
				'side-nav': { mode: 'inline', width: 320 },
				panel: { width: 500 },
				'chat-panel': { width: 400 },
			});
		},
	);

	it.each([
		{ target: 500, maxWidth: undefined, local: 420, chat: 500 },
		{ target: 400, maxWidth: undefined, local: 520, chat: 400 },
		{ target: 100, maxWidth: undefined, local: 600, chat: 320 },
		{ target: 400, maxWidth: '30vw' as const, local: 480, chat: 400 },
	])(
		'gives released Chat space to local: $target, max $maxWidth',
		({ target, maxWidth, local, chat }) => {
			const result = calculateLayoutAreaStates({
				viewportWidth: 1600,
				isChatPanelOverlay: false,
				isSideNavOverlay: false,
				mainMinWidth: 320,
				areas: {
					...openAreas,
					panel: { ...openAreas.panel, maxWidth },
					'chat-panel': {
						...openAreas['chat-panel'],
						liveResize: { mode: 'inline', width: target },
					},
				},
				resizeSession: {
					area: 'chat-panel',
					baselineWidths: { 'side-nav': 320, panel: 320, 'chat-panel': 600 },
				},
			});
			expect(result).toMatchObject({
				'side-nav': { width: 320 },
				panel: { width: local },
				'chat-panel': { width: chat },
			});
		},
	);

	it.each([true, false])(
		'does not grow a non-inline local panel when Chat shrinks (open: %s)',
		(isOpen) => {
			const result = calculateLayoutAreaStates({
				viewportWidth: 1600,
				isChatPanelOverlay: false,
				isSideNavOverlay: false,
				mainMinWidth: 320,
				areas: {
					...openAreas,
					panel: { ...openAreas.panel, isOpen },
					'chat-panel': { ...openAreas['chat-panel'], liveResize: { mode: 'inline', width: 400 } },
				},
				resizeSession: {
					area: 'chat-panel',
					baselineWidths: { 'side-nav': 320, 'chat-panel': 600 },
				},
			});
			expect(result['chat-panel']?.width).toBe(400);
			expect(result['side-nav']?.width).toBe(320);
			expect(result.panel).toEqual(
				isOpen ? expect.objectContaining({ mode: 'overlay', width: 400 }) : undefined,
			);
		},
	);
	it.each([
		{ target: 480, local: 480, nav: 320 },
		{ target: 600, local: 600, nav: 280 },
		{ target: 640, local: 640, nav: 240 },
		{ target: 641, local: 641, nav: undefined },
		{ target: 1000, local: 880, nav: undefined },
	])('keeps Chat fixed during local growth to $target', ({ target, local, nav }) => {
		const result = calculateLayoutAreaStates({
			viewportWidth: 1600,
			isChatPanelOverlay: false,
			isSideNavOverlay: false,
			mainMinWidth: 320,
			areas: {
				...openAreas,
				panel: { ...openAreas.panel, liveResize: { mode: 'inline', width: target } },
			},
			resizeSession: {
				area: 'panel',
				baselineWidths: { 'side-nav': 320, panel: 400, 'chat-panel': 400 },
			},
		});
		expect(result['side-nav']?.width).toBe(nav);
		expect(result.panel).toMatchObject({ width: local, resizeBounds: { max: 880 } });
		expect(result['chat-panel']?.width).toBe(400);
	});

	it('cascades local shrinking towards Chat only after reaching the local minimum', () => {
		const result = calculateLayoutAreaStates({
			viewportWidth: 1600,
			isChatPanelOverlay: false,
			isSideNavOverlay: false,
			mainMinWidth: 320,
			areas: {
				...openAreas,
				panel: { ...openAreas.panel, liveResize: { mode: 'inline', width: 280 } },
			},
			resizeSession: {
				area: 'panel',
				baselineWidths: { 'side-nav': 320, panel: 400, 'chat-panel': 400 },
			},
		});
		expect(result).toMatchObject({
			'side-nav': { width: 320 },
			panel: { width: 320 },
			'chat-panel': { width: 360 },
		});
	});

	it('keeps an existing overlay out of a cascading inline resize and its keyboard bounds', () => {
		const initial = calculateLayoutAreaStates({
			viewportWidth: 1300,
			isChatPanelOverlay: false,
			isSideNavOverlay: false,
			mainMinWidth: 320,
			areas: openAreas,
			initialModes: { 'side-nav': 'inline', panel: 'overlay', 'chat-panel': 'inline' },
		});
		expect(initial['chat-panel']?.resizeBounds.max).toBe(980);
		const resized = calculateLayoutAreaStates({
			viewportWidth: 1300,
			isChatPanelOverlay: false,
			isSideNavOverlay: false,
			mainMinWidth: 320,
			areas: {
				...openAreas,
				'chat-panel': { ...openAreas['chat-panel'], liveResize: { mode: 'inline', width: 980 } },
			},
			resizeSession: { area: 'chat-panel', baselineWidths: { 'side-nav': 320, 'chat-panel': 400 } },
		});
		expect(resized['side-nav']).toBeUndefined();
		expect(resized.panel?.mode).toBe('overlay');
		expect(resized['chat-panel']?.width).toBe(980);
	});

	it('collapses SideNav only after inline siblings reach minimum, without widening them again', () => {
		const allocate = (width: number) =>
			calculateLayoutAreaStates({
				viewportWidth: 1600,
				isChatPanelOverlay: false,
				isSideNavOverlay: false,
				mainMinWidth: 320,
				areas: {
					...openAreas,
					'chat-panel': { ...openAreas['chat-panel'], liveResize: { mode: 'inline', width } },
				},
				resizeSession: {
					area: 'chat-panel',
					baselineWidths: { 'side-nav': 320, panel: 400, 'chat-panel': 400 },
				},
			});
		expect(allocate(720)).toMatchObject({
			'side-nav': { width: 240 },
			panel: { width: 320 },
			'chat-panel': { width: 720 },
		});
		const collapsed = allocate(740);
		expect(collapsed['side-nav']).toBeUndefined();
		expect(collapsed).toMatchObject({ panel: { width: 320 }, 'chat-panel': { width: 740 } });
		expect(allocate(1200)).toMatchObject({ panel: { width: 320 }, 'chat-panel': { width: 960 } });
	});

	it.each([0, 200, 500])(
		'caps overlay SideNav to Main after %ipx of occupied tracks',
		(occupiedWidth) => {
			const max = (700 - occupiedWidth) * 0.9;
			expect(
				calculateLayoutAreaStates({
					viewportWidth: 1000,
					layoutWidth: 700,
					occupiedWidth,
					isChatPanelOverlay: false,
					isSideNavOverlay: true,
					mainMinWidth: 320,
					areas: { 'side-nav': { defaultWidth: 900, minWidth: 240, isOpen: true } },
				})['side-nav'],
			).toEqual({
				mode: 'overlay',
				width: max,
				minWidth: Math.min(240, max),
				resizeBounds: { min: Math.min(240, max), max },
			});
		},
	);
	it.each([
		{ viewportWidth: 1000, chatMinWidth: 800, isChatPanelOverlay: false },
		{ viewportWidth: 700, chatMinWidth: 320, isChatPanelOverlay: true },
	])(
		'does not reserve inline space for overlay chat (%j)',
		({ viewportWidth, chatMinWidth, isChatPanelOverlay }) => {
			expect(
				calculateLayoutAreaStates({
					viewportWidth,
					isChatPanelOverlay,
					isSideNavOverlay: true,
					mainMinWidth: 320,
					areas: {
						panel: openAreas.panel,
						'chat-panel': { ...openAreas['chat-panel'], minWidth: chatMinWidth },
					},
				}),
			).toMatchObject({
				panel: { mode: 'inline', width: 320 },
				'chat-panel': { mode: 'overlay' },
			});
		},
	);
	it('allocates against Root content width while resolving vw against the viewport', () => {
		expect(
			calculateLayoutAreaStates({
				viewportWidth: 1200,
				isChatPanelOverlay: false,
				isSideNavOverlay: false,
				layoutWidth: 1185,
				mainMinWidth: 320,
				areas: openAreas,
			}).panel?.mode,
		).toBe('overlay');
		expect(
			calculateLayoutAreaStates({
				viewportWidth: 1200,
				isChatPanelOverlay: false,
				isSideNavOverlay: false,
				layoutWidth: 1185,
				mainMinWidth: '25vw',
				areas: { 'chat-panel': { defaultWidth: 1000, minWidth: '20vw', isOpen: true } },
			})['chat-panel'],
		).toMatchObject({ width: 885, minWidth: 240 });
	});

	it('does not select an implicit chat grid area when custom minimums fit below 40rem', () => {
		expect(
			calculateLayoutAreaStates({
				viewportWidth: 500,
				isChatPanelOverlay: true,
				isSideNavOverlay: true,
				mainMinWidth: 200,
				areas: { 'chat-panel': { defaultWidth: 400, minWidth: '200px', isOpen: true } },
			})['chat-panel']?.mode,
		).toBe('overlay');
	});

	it('reserves occupied tracks and overlays SideNav when its minimum cannot fit', () => {
		expect(
			calculateLayoutAreaStates({
				viewportWidth: 1024,
				isChatPanelOverlay: false,
				isSideNavOverlay: false,
				occupiedWidth: 512,
				mainMinWidth: 320,
				areas: { 'side-nav': openAreas['side-nav'] },
			}),
		).toMatchObject({ 'side-nav': { mode: 'overlay' } });
	});

	it('compresses managed areas after subtracting Ribbon, Aside and legacy Panel', () => {
		expect(
			calculateLayoutAreaStates({
				viewportWidth: 2000,
				isChatPanelOverlay: false,
				isSideNavOverlay: false,
				occupiedWidth: 700,
				mainMinWidth: 320,
				areas: openAreas,
			}),
		).toMatchObject({
			'side-nav': { width: 320 },
			panel: { width: 320 },
			'chat-panel': { width: 340 },
		});
	});

	it('uses the remaining Main region to constrain local overlays', () => {
		expect(
			calculateLayoutAreaStates({
				viewportWidth: 1440,
				isChatPanelOverlay: false,
				isSideNavOverlay: false,
				occupiedWidth: 600,
				mainMinWidth: 320,
				areas: openAreas,
			}),
		).toMatchObject({
			'side-nav': { mode: 'inline', width: 320 },
			panel: { mode: 'overlay', width: 400 },
			'chat-panel': { mode: 'overlay' },
		});
	});

	it('fits all areas at their large default widths when space allows', () => {
		expect(calculate(2048)).toMatchObject({
			'side-nav': { mode: 'inline', width: 320 },
			panel: { mode: 'inline', width: 400 },
			'chat-panel': { mode: 'inline', width: 400 },
		});
	});

	it('shrinks areas in panel, chat panel, then side nav order', () => {
		expect(calculate(1300)).toMatchObject({
			'side-nav': { width: 320 },
			panel: { width: 320 },
			'chat-panel': { width: 340 },
		});
	});

	it('does not protect previously resized regions from viewport compression', () => {
		expect(
			calculate(1300, {
				...openAreas,
				panel: { ...openAreas.panel, preferredWidth: 400 },
				'chat-panel': {
					...openAreas['chat-panel'],
					preferredWidth: 400,
				},
			}),
		).toMatchObject({
			'side-nav': { width: 320 },
			panel: { width: 320 },
			'chat-panel': { width: 340 },
		});
	});

	it.each([undefined, 560])(
		'keeps ChatPanel fixed when local growth collapses SideNav (preferred width: %s)',
		(preferredWidth) => {
			expect(
				calculateLayoutAreaStates({
					viewportWidth: 1440,
					isChatPanelOverlay: false,
					isSideNavOverlay: false,
					mainMinWidth: 320,
					areas: {
						'side-nav': { defaultWidth: 240, minWidth: 240, isOpen: true },
						panel: {
							defaultWidth: 320,
							minWidth: 320,
							isOpen: true,
							liveResize: { mode: 'inline', width: 503 },
						},
						'chat-panel': {
							defaultWidth: 560,
							minWidth: 320,
							isOpen: true,
							preferredWidth,
						},
					},
					resizeSession: {
						area: 'panel',
						baselineWidths: { 'side-nav': 240, panel: 320, 'chat-panel': 560 },
					},
				}),
			).toMatchObject({
				panel: { width: 503 },
				'chat-panel': { width: 560 },
			});
		},
	);

	it('promotes the panel to overlay before the chat panel', () => {
		expect(calculate(1024)).toMatchObject({
			'side-nav': { mode: 'inline' },
			panel: { mode: 'overlay' },
			'chat-panel': { mode: 'inline' },
		});
		expect(calculate(960)).toMatchObject({
			'side-nav': { mode: 'overlay' },
			panel: { mode: 'inline' },
			'chat-panel': { mode: 'inline' },
		});
		expect(calculate(959)).toMatchObject({
			panel: { mode: 'overlay' },
			'chat-panel': { mode: 'inline' },
		});
		expect(calculate(639)).toMatchObject({
			panel: { mode: 'overlay' },
			'chat-panel': { mode: 'overlay' },
		});
	});

	it('derives overlay thresholds from overridden minimum widths', () => {
		const areas = {
			...openAreas,
			'chat-panel': { ...openAreas['chat-panel'], minWidth: 280 },
		};

		expect(calculate(640, areas)['chat-panel']?.mode).toBe('inline');
		expect(calculate(639, areas)['chat-panel']?.mode).toBe('overlay');
		expect(calculate(599, areas)['chat-panel']?.mode).toBe('overlay');
	});

	it('uses compact panel and chat defaults below 64rem', () => {
		expect(calculate(960)).toMatchObject({
			panel: { width: 320 },
			'chat-panel': { width: 320 },
		});
	});

	it('uses the 64rem query instead of assuming a 16px browser font', () => {
		const inputs = {
			viewportWidth: 1100,
			isChatPanelOverlay: false,
			mainMinWidth: 320,
			areas: openAreas,
		};
		expect(calculateLayoutAreaStates({ ...inputs, isSideNavOverlay: true })).toMatchObject({
			'side-nav': { mode: 'overlay' },
			panel: { mode: 'inline', width: 320 },
			'chat-panel': { mode: 'inline', width: 320 },
		});
	});
});

describe.each([false, true])('layout area sizing (Strict Mode: %s)', (strictMode) => {
	beforeEach(() => {
		const matchMedia = window.matchMedia;
		jest.spyOn(window, 'matchMedia').mockImplementation((query) => ({
			...matchMedia(query),
			get matches() {
				return window.innerWidth >= (query === '(min-width: 64rem)' ? 1024 : 640);
			},
		}));
	});
	afterEach(() => jest.restoreAllMocks());

	const render = (ui: React.ReactElement) =>
		renderWithoutStrictMode(ui, { wrapper: strictMode ? React.StrictMode : React.Fragment });

	it('does not reallocate for callback-only changes and dismisses using the latest callback', async () => {
		const originalWidth = window.innerWidth;
		window.innerWidth = 600;
		const allocate = jest.spyOn(layoutAllocation, 'calculateLayoutAreaStates');
		const onClose = jest.fn();
		jest.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(600);
		jest
			.spyOn(HTMLElement.prototype, 'getBoundingClientRect')
			.mockReturnValue({ width: 320 } as DOMRect);
		let prepareResize: (() => Promise<boolean>) | undefined;
		function Areas({ version, navOpen }: { version: string; navOpen: boolean }) {
			useLayoutAreaSizing({
				area: 'side-nav',
				config: { ...openAreas['side-nav'], isOpen: navOpen },
			});
			const chat = useLayoutAreaSizing({
				area: 'chat-panel',
				config: { ...openAreas['chat-panel'], onRequestClose: () => onClose(version) },
			});
			prepareResize = chat.prepareResize;
			return (
				<output data-layout-chat-panel="" data-testid="chat">
					{chat.state?.width}
				</output>
			);
		}
		function Fixture({ version, navOpen = false }: { version: string; navOpen?: boolean }) {
			const ref = React.useRef<HTMLDivElement>(null);
			return (
				<DeferredLayoutAreaSizingProvider layoutRef={ref}>
					<div ref={ref}>
						<Areas version={version} navOpen={navOpen} />
					</div>
				</DeferredLayoutAreaSizingProvider>
			);
		}
		try {
			const { rerender } = render(<Fixture version="first" />);
			await act(async () => {
				void prepareResize?.();
			});
			await waitFor(() => expect(screen.getByTestId('chat')).toHaveTextContent('320'));
			allocate.mockClear();
			rerender(<Fixture version="second" />);
			rerender(<Fixture version="latest" />);
			expect(allocate).not.toHaveBeenCalled();
			expect(onClose).not.toHaveBeenCalled();
			// Opening navigation replaces chat; its close handler must not retain
			// the closure captured at registration, even when both update together.
			rerender(<Fixture version="opening navigation" navOpen />);
			expect(onClose).toHaveBeenCalledWith('opening navigation');
			expect(onClose.mock.calls.every(([version]) => version === 'opening navigation')).toBe(true);
		} finally {
			window.innerWidth = originalWidth;
			allocate.mockRestore();
		}
	});

	it.each(['pointer', 'keyboard'])(
		'retains local growth after controlled Chat shrinking by %s',
		(input) => {
			const originalWidth = window.innerWidth;
			window.innerWidth = 1600;
			let actions: ReturnType<typeof useLayoutAreaSizing>;
			function Area({ area, requestedWidth }: { area: LayoutArea; requestedWidth?: number }) {
				const sizing = useLayoutAreaSizing({
					area,
					config: {
						...openAreas[area],
						defaultWidth: area === 'panel' ? 320 : 400,
						requestedWidth,
					},
				});
				if (area === 'chat-panel') {
					actions = sizing;
				}
				return <output data-testid={area}>{sizing.state?.width}</output>;
			}
			const fixture = (width: number) => (
				<LayoutAreaSizingProvider>
					<Area area="side-nav" requestedWidth={320} />
					<Area area="panel" />
					<Area area="chat-panel" requestedWidth={width} />
				</LayoutAreaSizingProvider>
			);
			try {
				const { rerender } = render(fixture(600));
				expect(screen.getByTestId('panel')).toHaveTextContent(/^320$/);
				if (input === 'pointer') {
					act(() => actions.startResize('inline'));
					act(() => actions.resize('inline', 400));
					expect(screen.getByTestId('panel')).toHaveTextContent(/^520$/);
					// Reversing within the same gesture uses the original baseline.
					act(() => actions.resize('inline', 500));
					expect(screen.getByTestId('panel')).toHaveTextContent(/^420$/);
					act(() => actions.resize('inline', 400));
				}
				act(() => actions.completeResize('inline', 400));
				// A controlled consumer still owns acceptance of the requested width.
				expect(screen.getByTestId('chat-panel')).toHaveTextContent(/^600$/);
				expect(screen.getByTestId('panel')).toHaveTextContent(/^320$/);
				rerender(fixture(400));
				expect(screen.getByTestId('chat-panel')).toHaveTextContent(/^400$/);
				expect(screen.getByTestId('panel')).toHaveTextContent(/^520$/);
				expect(screen.getByTestId('side-nav')).toHaveTextContent(/^320$/);
				// Starting another gesture must not apply the released space twice.
				act(() => actions.startResize('inline'));
				expect(screen.getByTestId('panel')).toHaveTextContent(/^520$/);
			} finally {
				window.innerWidth = originalWidth;
			}
		},
	);

	it('restores a controlled drag preview until its completed request is accepted', () => {
		const originalWidth = window.innerWidth;
		window.innerWidth = 1600;
		let actions: ReturnType<typeof useLayoutAreaSizing>;
		function Area({ area, requestedWidth }: { area: LayoutArea; requestedWidth?: number }) {
			const sizing = useLayoutAreaSizing({ area, config: { ...openAreas[area], requestedWidth } });
			if (area === 'panel') {
				actions = sizing;
			}
			return <output data-testid={area}>{sizing.state?.width}</output>;
		}
		const fixture = (width: number) => (
			<LayoutAreaSizingProvider>
				<Area area="side-nav" />
				<Area area="panel" requestedWidth={width} />
				<Area area="chat-panel" />
			</LayoutAreaSizingProvider>
		);
		try {
			const { rerender } = render(fixture(400));
			act(() => actions.startResize('inline'));
			act(() => actions.resize('inline', 600));
			expect(screen.getByTestId('panel')).toHaveTextContent('600');
			expect(screen.getByTestId('chat-panel')).toHaveTextContent('400');
			expect(screen.getByTestId('side-nav')).toHaveTextContent('280');
			act(() => actions.completeResize('inline', 600));
			expect(screen.getByTestId('panel')).toHaveTextContent('400');
			expect(screen.getByTestId('side-nav')).toHaveTextContent('320');
			expect(screen.getByTestId('chat-panel')).toHaveTextContent('400');
			rerender(fixture(600));
			expect(screen.getByTestId('panel')).toHaveTextContent('600');
			expect(screen.getByTestId('side-nav')).toHaveTextContent('280');
			expect(screen.getByTestId('chat-panel')).toHaveTextContent('400');
		} finally {
			window.innerWidth = originalWidth;
		}
	});

	it('retains preferences while closed but clears them when the registration owner unmounts', () => {
		const originalWidth = window.innerWidth;
		window.innerWidth = 1600;
		let actions: ReturnType<typeof useLayoutAreaSizing>;
		function Panel({ isOpen, defaultWidth }: { isOpen: boolean; defaultWidth: number }) {
			actions = useLayoutAreaSizing({
				area: 'panel',
				config: { defaultWidth, minWidth: 320, isOpen },
			});
			return <output data-testid="panel-width">{actions.state?.width}</output>;
		}
		const fixture = (key: string, isOpen: boolean, defaultWidth: number) => (
			<LayoutAreaSizingProvider>
				<Panel key={key} isOpen={isOpen} defaultWidth={defaultWidth} />
			</LayoutAreaSizingProvider>
		);
		try {
			const { rerender } = render(fixture('first', true, 400));
			act(() => actions.completeResize('inline', 600));
			expect(screen.getByTestId('panel-width')).toHaveTextContent('600');
			rerender(fixture('first', false, 400));
			rerender(fixture('first', true, 400));
			expect(screen.getByTestId('panel-width')).toHaveTextContent('600');
			rerender(fixture('replacement', true, 450));
			expect(screen.getByTestId('panel-width')).toHaveTextContent('450');
		} finally {
			window.innerWidth = originalWidth;
		}
	});

	it('observes Root content changes without a window resize and uses the measured width on completion', () => {
		const originalWidth = window.innerWidth;
		window.innerWidth = 1200;
		const callbacks: ResizeObserverCallback[] = [];
		jest.spyOn(window, 'ResizeObserver').mockImplementation((callback) => {
			callbacks.push(callback);
			return { observe: jest.fn(), unobserve: jest.fn(), disconnect: jest.fn() };
		});
		jest.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(1185);
		let chatActions: ReturnType<typeof useLayoutAreaSizing> | undefined;
		function Area({ area }: { area: LayoutArea }) {
			const sizing = useLayoutAreaSizing({ area, config: openAreas[area] });
			if (area === 'chat-panel') {
				chatActions = sizing;
			}
			return (
				<output data-testid={area}>
					{sizing.state?.mode}:{sizing.state?.width}
				</output>
			);
		}
		function Fixture() {
			const ref = React.useRef<HTMLDivElement>(null);
			return (
				<LayoutAreaSizingProvider layoutRef={ref}>
					<div ref={ref} data-testid="root">
						<Area area="side-nav" />
						<Area area="panel" />
						<Area area="chat-panel" />
					</div>
				</LayoutAreaSizingProvider>
			);
		}
		try {
			const { unmount } = render(<Fixture />);
			expect(screen.getByTestId('panel')).toHaveTextContent('overlay');
			act(() => chatActions?.completeResize('inline', 1000));
			// SideNav collapses, while the existing local overlay reserves no inline track.
			expect(screen.getByTestId('chat-panel')).toHaveTextContent('inline:865');
			expect(screen.getByTestId('panel')).toHaveTextContent('overlay');
			const root = screen.getByTestId('root');
			act(() =>
				callbacks.forEach((callback) =>
					callback(
						[
							{
								target: root,
								contentRect: { ...root.getBoundingClientRect(), width: 1200 },
								borderBoxSize: [],
								contentBoxSize: [],
								devicePixelContentBoxSize: [],
							},
						],
						{} as ResizeObserver,
					),
				),
			);
			expect(window.innerWidth).toBe(1200);
			expect(screen.getByTestId('panel')).toHaveTextContent('inline:320');
			unmount();
		} finally {
			window.innerWidth = originalWidth;
		}
	});

	it.each(['chat-panel', 'side-nav'] as const)(
		'follows the rem media query for %s even when custom minimum widths would fit',
		(area) => {
			const originalWidth = window.innerWidth;
			window.innerWidth = area === 'side-nav' ? 1100 : 700;
			const query = new EventTarget();
			let matches = false;
			jest.spyOn(window, 'matchMedia').mockImplementation(() => ({
				get matches() {
					return matches;
				},
				media: '(min-width: 40rem)',
				onchange: null,
				addListener: jest.fn(),
				removeListener: jest.fn(),
				addEventListener: query.addEventListener.bind(query),
				removeEventListener: query.removeEventListener.bind(query),
				dispatchEvent: query.dispatchEvent.bind(query),
			}));
			function Chat() {
				useLayoutMainSizing(200);
				const { state } = useLayoutAreaSizing({
					area,
					config: { defaultWidth: 300, minWidth: 200, isOpen: true },
				});
				return <output data-testid="chat">{state?.mode}</output>;
			}
			try {
				render(
					<LayoutAreaSizingProvider>
						<Chat />
					</LayoutAreaSizingProvider>,
				);
				expect(screen.getByTestId('chat')).toHaveTextContent('overlay');
				act(() => {
					matches = true;
					query.dispatchEvent(new Event('change'));
				});
				expect(screen.getByTestId('chat')).toHaveTextContent('inline');
			} finally {
				window.innerWidth = originalWidth;
			}
		},
	);

	it.each<LayoutArea>(['side-nav', 'panel', 'chat-panel'])(
		'cascades %s growth without snapping on completion',
		(area) => {
			const originalWidth = window.innerWidth;
			window.innerWidth = 1600;
			let actions: ReturnType<typeof useLayoutAreaSizing>;
			function Area({ name }: { name: LayoutArea }) {
				const sizing = useLayoutAreaSizing({ area: name, config: openAreas[name] });
				if (name === area) {
					actions = sizing;
				}
				return <output data-testid={name}>{sizing.state?.width}</output>;
			}
			const expectWidths = (widths: Record<LayoutArea, number>) => {
				for (const name of ['side-nav', 'panel', 'chat-panel'] as const) {
					expect(screen.getByTestId(name)).toHaveTextContent(new RegExp(`^${widths[name]}$`));
				}
			};
			try {
				render(
					<LayoutAreaSizingProvider>
						<Area name="side-nav" />
						<Area name="panel" />
						<Area name="chat-panel" />
					</LayoutAreaSizingProvider>,
				);
				const target = area === 'chat-panel' ? 700 : 600;
				const result =
					area === 'side-nav'
						? { 'side-nav': 600, panel: 320, 'chat-panel': 360 }
						: area === 'panel'
							? { 'side-nav': 280, panel: 600, 'chat-panel': 400 }
							: { 'side-nav': 260, panel: 320, 'chat-panel': 700 };
				act(() => actions.startResize('inline'));
				expectWidths({ 'side-nav': 320, panel: 400, 'chat-panel': 400 });
				act(() => actions.resize('inline', target));
				expectWidths(result);
				act(() => actions.completeResize('inline', target));
				expectWidths(result);
				act(() => actions.startResize('inline'));
				act(() => actions.resize('inline', openAreas[area].minWidth));
				const shrunk = {
					...result,
					[area]: openAreas[area].minWidth,
					...(area === 'chat-panel'
						? { panel: result.panel + target - openAreas[area].minWidth }
						: {}),
				};
				expectWidths(shrunk);
				act(() => actions.completeResize('inline', openAreas[area].minWidth));
				expectWidths(shrunk);
			} finally {
				window.innerWidth = originalWidth;
			}
		},
	);

	it('retains cascaded widths through successive resizes, then responds to viewport changes', () => {
		const originalWidth = window.innerWidth;
		window.innerWidth = 1300;
		const actions: Partial<Record<LayoutArea, ReturnType<typeof useLayoutAreaSizing>>> = {};
		function Area({ area }: { area: LayoutArea }) {
			const sizing = useLayoutAreaSizing({ area, config: openAreas[area] });
			actions[area] = sizing;
			return <output data-testid={area}>{sizing.state?.width}</output>;
		}
		try {
			render(
				<LayoutAreaSizingProvider>
					<Area area="side-nav" />
					<Area area="panel" />
					<Area area="chat-panel" />
				</LayoutAreaSizingProvider>,
			);
			for (const [area, width] of [
				['chat-panel', 420],
				['panel', 360],
			] as const) {
				act(() => actions[area]?.startResize('inline'));
				act(() => actions[area]?.resize('inline', width));
				const before = ['side-nav', 'panel', 'chat-panel'].map(
					(name) => screen.getByTestId(name).textContent,
				);
				act(() =>
					actions[area]?.completeResize('inline', Number(screen.getByTestId(area).textContent)),
				);
				expect(
					['side-nav', 'panel', 'chat-panel'].map((name) => screen.getByTestId(name).textContent),
				).toEqual(before);
			}
			expect(screen.getByTestId('side-nav')).toBeEmptyDOMElement();
			expect(screen.getByTestId('panel')).toHaveTextContent('360');
			expect(screen.getByTestId('chat-panel')).toHaveTextContent('420');
			act(() => {
				window.innerWidth = 1200;
				window.dispatchEvent(new Event('resize'));
			});
			expect(screen.getByTestId('side-nav')).toHaveTextContent('240');
			expect(screen.getByTestId('panel')).toHaveTextContent('320');
			expect(screen.getByTestId('chat-panel')).toHaveTextContent('320');
		} finally {
			window.innerWidth = originalWidth;
		}
	});

	it('keeps resize callbacks stable and only renders regions whose sizing changes', () => {
		const originalWidth = window.innerWidth;
		window.innerWidth = 1800;
		const renders = { 'side-nav': 0, panel: 0, 'chat-panel': 0, main: 0 };
		let chatActions: ReturnType<typeof useLayoutAreaSizing> | undefined;
		function Area({ area }: { area: LayoutArea }) {
			const sizing = useLayoutAreaSizing({ area, config: openAreas[area] });
			renders[area]++;
			if (area === 'chat-panel') {
				chatActions = sizing;
			}
			return <output data-testid={area}>{sizing.state?.width}</output>;
		}
		function Main() {
			useLayoutMainSizing(320);
			renders.main++;
			return null;
		}
		try {
			render(
				<LayoutAreaSizingProvider>
					<Main />
					<Area area="side-nav" />
					<Area area="panel" />
					<Area area="chat-panel" />
				</LayoutAreaSizingProvider>,
			);
			const initialRenders = { ...renders };
			const completeResize = chatActions?.completeResize;
			act(() => chatActions?.startResize('inline'));
			act(() => chatActions?.resize('inline', 500));
			expect(screen.getByTestId('chat-panel')).toHaveTextContent('500');
			expect(renders['side-nav']).toBe(initialRenders['side-nav']);
			expect(renders.panel).toBe(initialRenders.panel);
			expect(renders.main).toBe(initialRenders.main);
			const rendersAfterDrag = { ...renders };
			act(() => chatActions?.resize('inline', 500));
			expect(renders).toEqual(rendersAfterDrag);
			act(() => chatActions?.completeResize('inline', 500));
			act(() => chatActions?.startResize('inline'));
			act(() => chatActions?.resize('inline', 2000));
			const rendersAtLimit = { ...renders };
			act(() => chatActions?.resize('inline', 2100));
			expect(renders).toEqual(rendersAtLimit);
			act(() => {
				window.innerWidth = 1700;
				window.dispatchEvent(new Event('resize'));
			});
			expect(chatActions?.completeResize).toBe(completeResize);
			expect(renders.main).toBe(initialRenders.main);
		} finally {
			window.innerWidth = originalWidth;
		}
	});

	it('closes the older overlay above 639px when rem queries select the mobile layout', async () => {
		const originalInnerWidth = window.innerWidth;
		window.innerWidth = 700;
		const matchMedia = jest.mocked(window.matchMedia).getMockImplementation()!;
		jest.spyOn(window, 'matchMedia').mockImplementation((query) => ({
			...matchMedia(query),
			matches: false,
		}));
		const closeSideNav = jest.fn();
		const closeChatPanel = jest.fn();

		function Area({ area, onRequestClose }: { area: LayoutArea; onRequestClose: () => void }) {
			useLayoutAreaSizing({
				area,
				config: {
					defaultWidth: 320,
					minWidth: 320,
					isOpen: true,
					onRequestClose,
				},
			});
			return null;
		}

		render(
			<DeferredLayoutAreaSizingProvider>
				<Area area="side-nav" onRequestClose={closeSideNav} />
				<Area area="chat-panel" onRequestClose={closeChatPanel} />
			</DeferredLayoutAreaSizingProvider>,
		);

		await waitFor(() => expect(closeSideNav).toHaveBeenCalled());
		expect(closeChatPanel).not.toHaveBeenCalled();
		window.innerWidth = originalInnerWidth;
	});
});

describe('local overlay clearance', () => {
	beforeEach(() => passGate('platform-dst-chat-panel-layout'));

	it.each([320, 375, 639])('retains the local minimum at %ipx', (viewport) => {
		expect(calculate(viewport).panel).toMatchObject({ mode: 'overlay', width: 320, minWidth: 320 });
	});

	it.each([
		[1040, 288, 400],
		[1028, 288, 388],
		[1024, 288, 384],
	])('reserves clearance at %ipx', (viewport, nav, chat) => {
		const result = calculate(viewport);
		expect(result).toMatchObject({
			'side-nav': { mode: 'inline', width: nav },
			panel: { mode: 'overlay', width: 320 },
			'chat-panel': { mode: 'inline', width: chat },
		});
		expect(viewport - nav - chat - result.panel!.width).toBe(32);
	});

	it('restores automatic compression on close and retains explicit resized widths', () => {
		const closed = { ...openAreas, panel: { ...openAreas.panel, isOpen: false } };
		expect(calculate(1040, closed)).toMatchObject({
			'side-nav': { width: 320 },
			'chat-panel': { width: 400 },
		});
		expect(
			calculate(1040, { ...closed, 'side-nav': { ...closed['side-nav'], preferredWidth: 260 } }),
		).toMatchObject({ 'side-nav': { width: 260 }, 'chat-panel': { width: 400 } });
	});

	it.each([
		[1040, 368],
		[1101, 414.9],
	])('caps local overlay growth at %ipx without shrinking Chat', (viewportWidth, max) => {
		const result = calculateLayoutAreaStates({
			viewportWidth,
			isChatPanelOverlay: false,
			isSideNavOverlay: false,
			mainMinWidth: 320,
			areas: {
				...openAreas,
				panel: { ...openAreas.panel, liveResize: { mode: 'overlay', width: 600 } },
			},
			resizeSession: {
				area: 'panel',
				baselineWidths: { 'side-nav': 288, 'chat-panel': 400 },
				overlayModes: { 'side-nav': 'inline', panel: 'overlay', 'chat-panel': 'inline' },
			},
		});
		expect(result).toMatchObject({
			'side-nav': { width: 240 },
			'chat-panel': { width: 400 },
			panel: { width: expect.closeTo(max), resizeBounds: { min: 320, max: expect.closeTo(max) } },
		});
	});

	it.each([
		[349, 400],
		[429, 320],
		[800, 320],
	])('caps a SideNav request of %ipx', (target, chat) => {
		const result = calculateLayoutAreaStates({
			viewportWidth: 1101,
			isChatPanelOverlay: false,
			isSideNavOverlay: false,
			mainMinWidth: 320,
			areas: {
				...openAreas,
				panel: { ...openAreas.panel, preferredWidth: 320 },
				'side-nav': { ...openAreas['side-nav'], liveResize: { mode: 'inline', width: target } },
			},
			resizeSession: { area: 'side-nav', baselineWidths: { 'side-nav': 320, 'chat-panel': 400 } },
		});
		expect(result).toMatchObject({
			'side-nav': { width: Math.min(target, 429), resizeBounds: { max: 429 } },
			'chat-panel': { width: chat },
			panel: { width: 320 },
		});
	});

	it.each([
		{ viewport: 1024, nav: 320, panelMode: 'overlay' },
		{ viewport: 1040, nav: 240, panelMode: 'inline' },
		{ viewport: 1071, nav: 271, panelMode: 'inline' },
	])(
		'moves Chat to overlay when custom local minimum needs clearance at $viewport',
		({ viewport, nav, panelMode }) => {
			const result = calculate(viewport, {
				...openAreas,
				panel: { ...openAreas.panel, minWidth: 480 },
			});
			expect(result).toMatchObject({
				'side-nav': { mode: 'inline', width: nav },
				'chat-panel': { mode: 'overlay' },
				panel: { mode: panelMode, width: 480 },
			});
			expect(viewport - nav - result.panel!.width).toBeGreaterThanOrEqual(32);
		},
	);

	it('retains desktop navigation when custom minimums exceed the host capacity', () => {
		const result = calculateLayoutAreaStates({
			viewportWidth: 1440,
			layoutWidth: 700,
			isChatPanelOverlay: false,
			isSideNavOverlay: false,
			mainMinWidth: 320,
			areas: { ...openAreas, panel: { ...openAreas.panel, minWidth: 480 } },
		});
		expect(result).toMatchObject({
			'side-nav': { mode: 'inline', width: 240 },
			'chat-panel': { mode: 'overlay', width: 400 },
			panel: { mode: 'overlay', width: 480 },
		});
	});

	it('uses custom panel and Main minimums', () => {
		const result = calculateLayoutAreaStates({
			viewportWidth: 1100,
			isChatPanelOverlay: false,
			isSideNavOverlay: false,
			mainMinWidth: 400,
			areas: { ...openAreas, panel: { ...openAreas.panel, minWidth: 360 } },
		});
		expect(result['side-nav']?.resizeBounds.max).toBe(380);
		expect(result.panel!.width).toBeGreaterThanOrEqual(360);
		expect(
			1100 - result['side-nav']!.width - result['chat-panel']!.width - result.panel!.width,
		).toBeGreaterThanOrEqual(32);
	});

	it.each([
		{ viewport: 800, chat: { mode: 'inline', width: 400 } },
		{ viewport: 760, chat: { mode: 'inline', width: 360 } },
		{ viewport: 720, chat: { mode: 'inline', width: 320 } },
		{ viewport: 719, chat: { mode: 'overlay' } },
	])(
		'keeps Main as wide as a custom local minimum without inline SideNav at $viewport',
		({ viewport, chat }) => {
			const result = calculate(viewport, {
				...openAreas,
				panel: { ...openAreas.panel, minWidth: 400 },
				'chat-panel': { ...openAreas['chat-panel'], compactDefaultWidth: 400 },
			});
			expect(result).toMatchObject({
				'side-nav': { mode: 'overlay' },
				'chat-panel': chat,
				panel: { mode: 'overlay', width: 400 },
			});
		},
	);

	it('does not reserve clearance for inline local panels or overlay SideNav', () => {
		expect(calculate(1200)).toMatchObject({
			'side-nav': { width: 240 },
			panel: { mode: 'inline', width: 320 },
			'chat-panel': { width: 320 },
		});
		expect(calculate(1023)).toMatchObject({
			'side-nav': { mode: 'overlay' },
			panel: { mode: 'inline', width: 320 },
			'chat-panel': { width: 320 },
		});
	});
});

it('preserves the gate-off overlay cap', () => {
	failGate('platform-dst-chat-panel-layout');
	expect(calculate(320).panel).toMatchObject({ width: 288, minWidth: 288 });
});

describe('XL viewport allocation', () => {
	it.each([
		{ layoutWidth: 1984, mainMinWidth: 320, expected: 500, mode: 'inline' },
		{ layoutWidth: 1400, mainMinWidth: 320, expected: 360, mode: 'inline' },
		{ layoutWidth: 1400, mainMinWidth: 800, expected: 500, mode: 'overlay' },
	])(
		'fits the XL default to the available layout: $layoutWidth, main $mainMinWidth',
		({ layoutWidth, mainMinWidth, expected, mode }) => {
			passGate('platform-dst-chat-panel-layout');
			const states = calculateLayoutAreaStates({
				viewportWidth: 1984,
				layoutWidth,
				mainMinWidth,
				isChatPanelOverlay: false,
				isSideNavOverlay: false,
				isXlViewport: true,
				areas: { ...openAreas, panel: { ...openAreas.panel, xlDefaultWidth: 500 } },
			});
			expect(states.panel).toMatchObject({ width: expected, mode });
			expect(states['chat-panel']?.width).toBe(mainMinWidth === 800 ? 320 : 400);
		},
	);
});
