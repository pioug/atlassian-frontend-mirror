import React from 'react';
import ReactDOM from 'react-dom';

import ExitingPersistence from '@atlaskit/motion/exiting-persistence';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';
import { act } from '@atlassian/testing-library/act';
import { render } from '@atlassian/testing-library/render';
import { screen } from '@atlassian/testing-library/screen';

import { panelLiveWidthVar } from '../../constants';
import { DangerouslyHoistSlotSizes } from '../../hoist-slot-sizes-context';
import { Panel } from '../../panel';
import * as panelSplitterProvider from '../../panel-splitter/provider';

it('should pass basic accessibility checks', async () => {
	const { container } = render(<Panel testId="panel">panel</Panel>);

	await expect(container).toBeAccessible();
});

it('should set the default panel width to the default value if width is not provided', () => {
	render(<Panel testId="panel">panel</Panel>);

	expect(screen.getByTestId('panel')).toHaveStyle({
		'--n_pnlW': `clamp(365px, 365px, round(nearest, calc((100vw - var(--n_sNvlw, 0px)) / 2), 1px))`,
	});
});

it('should set the default panel width to the provided value', () => {
	render(
		<Panel testId="panel" defaultWidth={399}>
			panel
		</Panel>,
	);

	expect(screen.getByTestId('panel')).toHaveStyle({
		'--n_pnlW': `clamp(399px, 399px, round(nearest, calc((100vw - var(--n_sNvlw, 0px)) / 2), 1px))`,
	});
});

it('should set the panel min width to 400px if the default width is larger', () => {
	render(
		<Panel testId="panel" defaultWidth={450}>
			panel
		</Panel>,
	);

	expect(screen.getByTestId('panel')).toHaveStyle({
		'--n_pnlW': `clamp(400px, 450px, round(nearest, calc((100vw - var(--n_sNvlw, 0px)) / 2), 1px))`,
	});
});

describe('resize bounds', () => {
	let PanelSplitterProvider: jest.SpiedFunction<typeof panelSplitterProvider.PanelSplitterProvider>;

	beforeEach(() => {
		PanelSplitterProvider = jest.spyOn(panelSplitterProvider, 'PanelSplitterProvider');
	});

	afterEach(() => {
		PanelSplitterProvider.mockRestore();
	});

	test.each([
		{ defaultWidth: 399, expectedResizeMinWidth: '399px' },
		{ defaultWidth: 400, expectedResizeMinWidth: '400px' },
		{ defaultWidth: 401, expectedResizeMinWidth: '400px' },
	])(
		'should use `defaultWidth` as minimum resize width, up to `400px` (`defaultWidth={$defaultWidth}`)',
		({ defaultWidth, expectedResizeMinWidth }) => {
			render(<Panel defaultWidth={defaultWidth}>panel</Panel>);

			expect(PanelSplitterProvider).toHaveBeenCalledTimes(1);

			// @ts-expect-error - FUN-1770 TS2488: noUncheckedIndexedAccess diagnostics at this line
			const [{ getResizeBounds }] = PanelSplitterProvider.mock.calls[0];

			expect(getResizeBounds()).toHaveProperty('min', expectedResizeMinWidth);
		},
	);

	it('should default the resize max width to half the viewport width when `maxWidth` is not provided', () => {
		render(<Panel>panel</Panel>);

		// @ts-expect-error - FUN-1770 TS2488: noUncheckedIndexedAccess diagnostics at this line
		const [{ getResizeBounds }] = PanelSplitterProvider.mock.calls[0];

		// jsdom defaults window.innerWidth to 1024, and the side nav is not mounted (0px).
		expect(getResizeBounds()).toHaveProperty('max', '512px');
	});

	it('should use the provided `maxWidth` as the resize max width', () => {
		render(<Panel maxWidth="70vw">panel</Panel>);

		// @ts-expect-error - FUN-1770 TS2488: noUncheckedIndexedAccess diagnostics at this line
		const [{ getResizeBounds }] = PanelSplitterProvider.mock.calls[0];

		expect(getResizeBounds()).toHaveProperty('max', '70vw');
	});
});

it('should use the provided `maxWidth` as the rendered width clamp maximum', () => {
	render(
		<Panel testId="panel" maxWidth="70vw">
			panel
		</Panel>,
	);

	expect(screen.getByTestId('panel')).toHaveStyle({
		'--n_pnlW': `clamp(365px, 365px, 70vw)`,
	});
});

describe('content change motion', () => {
	beforeEach(() => {
		jest.useFakeTimers();
	});

	afterEach(() => {
		act(() => {
			jest.runOnlyPendingTimers();
		});
		jest.useRealTimers();
	});

	it('updates content immediately when only panel motion is enabled', () => {
		passGate('platform-dst-motion-uplift-panel');
		failGate('platform-dst-motion-uplift-panel-content');
		const { rerender } = render(<Panel contentKey="first">First content</Panel>);

		rerender(<Panel contentKey="second">Second content</Panel>);

		expect(screen.queryByText('First content')).not.toBeInTheDocument();
		expect(screen.getByText('Second content')).toBeInTheDocument();
	});

	it('exits the previous content before entering the next content when only content motion is enabled', () => {
		failGate('platform-dst-motion-uplift-panel');
		passGate('platform-dst-motion-uplift-panel-content');
		const { rerender } = render(<Panel contentKey="first">First content</Panel>);

		rerender(<Panel contentKey="second">Second content</Panel>);

		expect(screen.getByText('First content')).toHaveCompiledCss(
			'animation',
			'var(--ds-panel-content-exit,50ms cubic-bezier(.6,0,.8,.6) FadeOut100to0)',
		);
		expect(screen.queryByText('Second content')).not.toBeInTheDocument();

		act(() => {
			jest.runAllTimers();
		});

		expect(screen.queryByText('First content')).not.toBeInTheDocument();
		expect(screen.getByText('Second content')).toBeInTheDocument();
	});

	it('updates unkeyed content immediately when content motion is enabled', () => {
		passGate('platform-dst-motion-uplift-panel-content');
		const { rerender } = render(<Panel>First content</Panel>);

		rerender(<Panel>Second content</Panel>);

		expect(screen.queryByText('First content')).not.toBeInTheDocument();
		expect(screen.getByText('Second content')).toBeInTheDocument();
	});
});

describe('opening by changing `defaultWidth`', () => {
	// Jira renders into a legacy root, where passive effects run after the browser has painted.
	const renderWithoutFlushingPassiveEffects = (element: React.ReactElement, host: Element) => {
		ReactDOM.render(element, host);
	};

	it('starts entering before the browser paints', () => {
		passGate('platform-dst-motion-uplift-panel');
		const host = document.body.appendChild(document.createElement('div'));
		renderWithoutFlushingPassiveEffects(
			<Panel testId="panel" defaultWidth={0}>
				panel
			</Panel>,
			host,
		);
		expect(screen.getByTestId('panel')).toHaveAttribute('data-panel-motion', 'hidden');

		renderWithoutFlushingPassiveEffects(
			<Panel testId="panel" defaultWidth={400}>
				panel
			</Panel>,
			host,
		);

		expect(screen.getByTestId('panel')).toHaveAttribute('data-panel-motion', 'entering');
		act(() => {
			ReactDOM.unmountComponentAtNode(host);
		});
		host.remove();
	});
});

describe('hoisted panel width', () => {
	afterEach(() => jest.restoreAllMocks());

	it('hoists no layout width while the panel exits, as Main has already taken the space back', () => {
		passGate('platform-dst-motion-uplift-panel');
		const renderPanel = (isOpen: boolean) => (
			<DangerouslyHoistSlotSizes.Provider value={true}>
				<ExitingPersistence>
					{isOpen && (
						<Panel testId="panel" defaultWidth={400}>
							Panel content
						</Panel>
					)}
				</ExitingPersistence>
			</DangerouslyHoistSlotSizes.Provider>
		);
		const { rerender } = render(renderPanel(true));
		expect(screen.getByTestId('panel')).toHaveTextContent(
			'@media (min-width: 90rem) { :root { --rightPanelWidth: var(--n_pnlRsz',
		);

		rerender(renderPanel(false));

		expect(screen.getByTestId('panel')).toHaveTextContent(
			'@media (min-width: 90rem) { :root { --rightPanelWidth: 0px } }',
		);
	});

	it.each([true, false])(
		'retains the remaining panel width when the newest closes first: %s',
		(closeNewestFirst) => {
			passGate('platform-dst-motion-uplift-panel');
			const resize = new Map<Element, () => void>();
			jest.spyOn(window, 'ResizeObserver').mockImplementation((callback) => ({
				observe: (element) => resize.set(element, () => callback([], {} as ResizeObserver)),
				unobserve: jest.fn(),
				disconnect: jest.fn(),
			}));
			const measure = jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect');
			const mountPanel = (id: string, width: number) => {
				measure.mockReturnValue({ width } as DOMRect);
				return render(
					<DangerouslyHoistSlotSizes.Provider value={true}>
						<Panel testId={id} defaultWidth={600}>
							Panel content
						</Panel>
					</DangerouslyHoistSlotSizes.Provider>,
				);
			};
			const liveWidth = () => document.documentElement.style.getPropertyValue(panelLiveWidthVar);
			const { unmount: closeFirst } = mountPanel('first', 400);
			expect(liveWidth()).toBe('400px');
			const { unmount: closeSecond } = mountPanel('second', 520);
			expect(liveWidth()).toBe('520px');

			measure.mockReturnValue({ width: 420 } as DOMRect);
			act(() => resize.get(screen.getByTestId('first'))?.());
			expect(liveWidth()).toBe('520px');
			const remaining = closeNewestFirst ? 'first' : 'second';
			(closeNewestFirst ? closeSecond : closeFirst)();
			expect(liveWidth()).toBe(closeNewestFirst ? '420px' : '520px');

			measure.mockReturnValue({ width: 460 } as DOMRect);
			act(() => resize.get(screen.getByTestId(remaining))?.());
			expect(liveWidth()).toBe('460px');
			(closeNewestFirst ? closeFirst : closeSecond)();
			expect(liveWidth()).toBe('');
		},
	);
});
