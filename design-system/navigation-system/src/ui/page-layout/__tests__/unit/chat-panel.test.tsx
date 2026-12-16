import React from 'react';

// Exercise sizing synchronously here; deferred delivery and hydration have their
// own coverage in deferred-layout-sizing.test.tsx.
jest.mock('../../layout-area-sizing-provider', () => ({
	LayoutAreaSizingProvider: jest.requireActual('../../layout-area-sizing-runtime')
		.LayoutAreaSizingRuntime,
}));

import { renderToString } from 'react-dom/server';

import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';
import { act } from '@atlassian/testing-library/act';
import { fireEvent } from '@atlassian/testing-library/fire-event';
import { render } from '@atlassian/testing-library/render';
import { screen } from '@atlassian/testing-library/screen';

import { ChatPanel } from '../../chat-panel';
import { layoutAreaStateContexts } from '../../layout-area-state-contexts';
import { Main } from '../../main/main';
import { PanelSplitter } from '../../panel-splitter/panel-splitter';
import * as panelSplitterProvider from '../../panel-splitter/provider';
import { Root } from '../../root';
import { useLayoutAreaSizing } from '../../use-layout-area-sizing';

it('publishes allocated widths without rewriting rules and releases ownership on handoff', () => {
	passGate('platform-dst-chat-panel-layout');
	const SizingProvider = layoutAreaStateContexts['chat-panel'].Provider;
	const layout = (width: number | undefined, open = true) => (
		<Root testId="layout">
			<SizingProvider
				value={width === undefined ? undefined : { mode: 'inline', width, minWidth: 320 }}
			>
				{open && (
					<ChatPanel onClose={jest.fn()} testId="chat">
						chat
					</ChatPanel>
				)}
			</SizingProvider>
		</Root>
	);
	const { rerender } = render(layout(400));
	const root = screen.getByTestId('layout');
	const chat = screen.getByTestId('chat');
	// Stylesheets have no accessible role; inspect them to detect per-resize rule rewrites.
	// eslint-disable-next-line testing-library/no-node-access
	const rules = chat.querySelector('style');
	expect(rules).toBeNull();
	expect(root.style.getPropertyValue('--n_chatManagedWidth')).toBe('400px');
	expect(root).toHaveAttribute('data-layout-chat-mode', 'inline');
	rerender(layout(520));
	expect(root.style.getPropertyValue('--n_chatManagedWidth')).toBe('520px');
	expect(chat).toHaveStyle({ '--n_cPnlW': '520px' });
	// eslint-disable-next-line testing-library/no-node-access
	expect(chat.querySelector('style')).toBeNull();
	rerender(layout(undefined));
	expect(root).toHaveAttribute('data-layout-chat-mode', 'responsive');
	expect(root.style.getPropertyValue('--n_chatManagedWidth')).toBe('');
	rerender(layout(360));
	expect(root.style.getPropertyValue('--n_chatManagedWidth')).toBe('360px');
	rerender(layout(360, false));
	expect(root).not.toHaveAttribute('data-layout-chat-mode');
	expect(root).not.toHaveAttribute('data-layout-chat-phase');
	expect(root.style.getPropertyValue('--n_chatManagedWidth')).toBe('');
});

function ResizeBoundsSiblings({ overlayNav }: { overlayNav: boolean }) {
	useLayoutAreaSizing({
		area: 'side-nav',
		config: { isOpen: true, defaultWidth: overlayNav ? 620 : 320, minWidth: '20vw' },
	});
	useLayoutAreaSizing({
		area: 'panel',
		config: { isOpen: true, defaultWidth: 400, minWidth: 320 },
	});
	return (
		<>
			<nav data-layout-slot data-testid="nav" />
			<Main minWidth={320} testId="main">
				<div data-layout-with-panel-slot data-testid="local" />
			</Main>
		</>
	);
}

it.each([600, 300])('keeps overlay keyboard values and completion within a %ipx Root', (width) => {
	passGate('platform-dst-chat-panel-layout');
	const originalWidth = window.innerWidth;
	window.innerWidth = width;
	jest.useFakeTimers();
	const matchMedia = window.matchMedia;
	jest.spyOn(window, 'matchMedia').mockImplementation((query) => ({
		...matchMedia(query),
		matches: false,
	}));
	jest.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(width);
	const onResizeEnd = jest.fn();
	try {
		render(
			<Root>
				<Main>main</Main>
				<ChatPanel onClose={jest.fn()} testId="chat" maxWidth="1000px">
					<PanelSplitter label="Resize chat" onResizeEnd={onResizeEnd} />
				</ChatPanel>
			</Root>,
		);
		const slider = screen.getByRole('slider', { name: 'Resize chat', hidden: true });
		fireEvent.focus(slider);
		const maximum = Math.max(320, width * 0.9);
		expect(slider).toHaveAttribute('min', String(Math.min(320, maximum)));
		expect(slider).toHaveAttribute('max', String(maximum));
		// Simulate an input event queued with stale bounds before Root contracted.
		slider.setAttribute('max', '1000');
		// eslint-disable-next-line testing-library/prefer-user-event
		fireEvent.change(slider, { target: { value: 800 } });
		act(() => jest.runOnlyPendingTimers());
		expect(slider).toHaveValue(String(maximum));
		expect(screen.getByTestId('chat')).toHaveStyle({ '--n_cPnlW': `${maximum}px` });
		expect(onResizeEnd).toHaveBeenCalledWith(expect.objectContaining({ finalWidth: maximum }));
	} finally {
		window.innerWidth = originalWidth;
		jest.useRealTimers();
		jest.restoreAllMocks();
	}
});

it.each([false, true])(
	'aligns keyboard bounds, rendered width and completion with overlay nav: %s',
	(overlayNav) => {
		passGate('platform-dst-chat-panel-layout');
		const originalWidth = window.innerWidth;
		window.innerWidth = 1600;
		jest.useFakeTimers();
		const matchMedia = window.matchMedia;
		jest.spyOn(window, 'matchMedia').mockImplementation((query) => ({
			...matchMedia(query),
			matches: query === '(min-width: 64rem)' ? !overlayNav : true,
		}));
		jest.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(1600);
		const onResizeEnd = jest.fn();
		try {
			render(
				<Root>
					<ResizeBoundsSiblings overlayNav={overlayNav} />
					<ChatPanel onClose={jest.fn()} testId="chat" defaultWidth={400}>
						<PanelSplitter label="Resize chat" onResizeEnd={onResizeEnd} />
					</ChatPanel>
				</Root>,
			);
			const chat = screen.getByTestId('chat');
			const main = screen.getByTestId('main');
			const nav = screen.getByTestId('nav');
			const local = screen.getByTestId('local');
			// JSDOM has no layout. Model the allocator's initial geometry and CSS minimums.
			for (const [element, width] of [
				[chat, 400],
				[main, overlayNav ? 1200 : 880],
				[nav, overlayNav ? 620 : 320],
				[local, 400],
			] as const) {
				jest.spyOn(element, 'getBoundingClientRect').mockReturnValue({ width } as DOMRect);
			}
			const getComputedStyle = window.getComputedStyle;
			jest.spyOn(window, 'getComputedStyle').mockImplementation((element) => ({
				...getComputedStyle(element),
				gridArea:
					element === chat
						? 'chat-panel'
						: element === local
							? 'panel'
							: element === nav && !overlayNav
								? 'side-nav'
								: 'auto',
				getPropertyValue: (name: string) => getComputedStyle(element).getPropertyValue(name),
			}));
			const slider = screen.getByRole('slider', { name: 'Resize chat', hidden: true });
			fireEvent.focus(slider);
			const maximum = overlayNav ? 960 : 640;
			expect(slider).toHaveAttribute('max', String(maximum));
			// An over-limit keyboard request is clamped by the range input.
			// eslint-disable-next-line testing-library/prefer-user-event
			fireEvent.change(slider, { target: { value: 1500 } });
			act(() => jest.runOnlyPendingTimers());
			expect(slider).toHaveValue(String(maximum));
			expect(chat).toHaveStyle({ '--n_cPnlW': `${maximum}px` });
			expect(onResizeEnd).toHaveBeenCalledWith({ initialWidth: 400, finalWidth: maximum });
		} finally {
			window.innerWidth = originalWidth;
			jest.useRealTimers();
			jest.restoreAllMocks();
		}
	},
);

it('should pass basic accessibility checks', async () => {
	const { container } = render(
		<ChatPanel onClose={jest.fn()} testId="chat-panel">
			chat panel
		</ChatPanel>,
	);

	await expect(container).toBeAccessible();
});

it('should use the default width and resize bounds', () => {
	const PanelSplitterProvider = jest.spyOn(panelSplitterProvider, 'PanelSplitterProvider');
	PanelSplitterProvider.mockClear();

	render(
		<ChatPanel onClose={jest.fn()} testId="chat-panel">
			chat panel
		</ChatPanel>,
	);

	expect(screen.getByTestId('chat-panel')).toHaveStyle({
		'--n_cPnlW': 'clamp(320px, 400px, 100vw)',
		'--n_cPnlOverlayW': 'clamp(320px, 320px, min(90vw, 100vw))',
	});

	// @ts-expect-error - FUN-1770 TS2488: noUncheckedIndexedAccess diagnostics at this line
	const [{ getResizeBounds }] = PanelSplitterProvider.mock.calls[0];
	expect(getResizeBounds()).toEqual({ min: '320px', max: '90vw' });
});

it('should use provided width values', () => {
	const PanelSplitterProvider = jest.spyOn(panelSplitterProvider, 'PanelSplitterProvider');
	PanelSplitterProvider.mockClear();

	render(
		<ChatPanel
			onClose={jest.fn()}
			testId="chat-panel"
			defaultWidth={500}
			minWidth="360px"
			maxWidth="80vw"
		>
			chat panel
		</ChatPanel>,
	);

	expect(screen.getByTestId('chat-panel')).toHaveStyle({
		'--n_cPnlW': 'clamp(360px, 500px, 80vw)',
		'--n_cPnlOverlayW': 'clamp(360px, 500px, min(90vw, 80vw))',
	});

	// @ts-expect-error - FUN-1770 TS2488: noUncheckedIndexedAccess diagnostics at this line
	const [{ getResizeBounds }] = PanelSplitterProvider.mock.calls[0];
	expect(getResizeBounds()).toEqual({ min: '360px', max: '80vw' });
});

it('should overlay the app only when Main and ChatPanel cannot both fit at their minimum widths', () => {
	render(
		<ChatPanel onClose={jest.fn()} testId="chat-panel">
			chat panel
		</ChatPanel>,
	);

	expect(screen.getByTestId('chat-panel')).toHaveCompiledCss('grid-area', '2/1/-1/-1');
	expect(screen.getByTestId('chat-panel')).toHaveCompiledCss('grid-area', 'chat-panel', {
		media: '(min-width: 40rem)',
	});
});

it('should use separate compact overlay and large inline defaults', () => {
	render(
		<ChatPanel onClose={jest.fn()} testId="chat-panel">
			chat panel
		</ChatPanel>,
	);

	expect(screen.getByTestId('chat-panel')).toHaveCompiledCss(
		'width',
		'var(--n_cPnlRsz,clamp(320px, 320px, min(90vw, 100vw)))',
	);
	expect(screen.getByTestId('chat-panel')).toHaveCompiledCss(
		'width',
		'var(--n_cPnlRsz,clamp(320px, 400px, 100vw))',
		{
			media: '(min-width: 40rem)',
		},
	);
});

it('should set the accessible label and test ID', () => {
	render(
		<ChatPanel onClose={jest.fn()} label="Rovo chat" testId="chat-panel">
			chat panel
		</ChatPanel>,
	);

	expect(screen.getByTestId('chat-panel')).toHaveAccessibleName('Rovo chat');
});

it('keeps the overlay above existing layout layers without raising the inline panel', () => {
	render(
		<ChatPanel onClose={jest.fn()} testId="chat-panel">
			chat panel
		</ChatPanel>,
	);
	expect(screen.getByTestId('chat-panel')).toHaveCompiledCss('z-index', '5');
	expect(screen.getByTestId('chat-panel')).toHaveCompiledCss('z-index', 'auto', {
		media: '(min-width: 40rem)',
	});
});

it('constrains the server-rendered chat track before hydration at the inline breakpoint', () => {
	passGate('platform-dst-chat-panel-layout');
	passGate('platform-dst-motion-uplift-panel');
	const originalWidth = window.innerWidth;
	window.innerWidth = 640;
	const matchMedia = window.matchMedia;
	const media = jest.spyOn(window, 'matchMedia').mockImplementation((query) => ({
		...matchMedia(query),
		matches: query === '(min-width: 40rem)',
	}));
	const width = jest.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(640);
	const element = (
		<Root testId="root">
			<Main testId="main">main</Main>
			<ChatPanel onClose={jest.fn()} testId="chat">
				chat
			</ChatPanel>
		</Root>
	);
	try {
		// renderToString returns HTML, not a Testing Library render result.
		// eslint-disable-next-line testing-library/render-result-naming-convention
		const markup = renderToString(element);
		// The server cannot measure Root. Its CSS must let the chat track shrink,
		// and constrain the chat element to that track before any effects run.
		expect(markup).toContain('minmax(var(--n_mainMinW),1fr) var(--n_chatTrack,0)');
		expect(markup).toMatch(/@property --n_layoutW\s*\{\s*syntax:\s*["']<length>["']/);
		expect(markup).toContain('@container navigation-chat-space (min-width: 320px)');
		expect(markup).not.toContain('&gt;');
		expect(markup).toContain('max-width:100%');
		const container = document.createElement('div');
		container.innerHTML = markup;
		document.body.appendChild(container);
		const { unmount } = render(element, { container, hydrate: true });
		expect(screen.getByTestId('chat')).toHaveStyle({ '--n_cPnlW': '320px' });
		unmount();
	} finally {
		window.innerWidth = originalWidth;
		media.mockRestore();
		width.mockRestore();
	}
});

// Cover the CSS fallback used before the sizing runtime is activated.
it.each([
	{ defaultWidth: undefined, compactDefaultWidth: undefined, inline: 400, compact: 320 },
	{ defaultWidth: 440, compactDefaultWidth: undefined, inline: 440, compact: 440 },
	{ defaultWidth: 440, compactDefaultWidth: 360, inline: 440, compact: 360 },
	{ defaultWidth: undefined, compactDefaultWidth: 360, inline: 400, compact: 360 },
])(
	'uses independent chat defaults: %o',
	({ defaultWidth, compactDefaultWidth, inline, compact }) => {
		passGate('platform-dst-chat-panel-layout');
		render(
			<ChatPanel
				onClose={jest.fn()}
				testId="chat"
				defaultWidth={defaultWidth}
				compactDefaultWidth={compactDefaultWidth}
			>
				chat
			</ChatPanel>,
		);
		expect(screen.getByTestId('chat')).toHaveStyle({
			'--n_cPnlW': `clamp(320px, ${inline}px, 100vw)`,
			'--n_cPnlOverlayW': `clamp(320px, var(--n_chatDefaultW, ${compact}px), max(320px, min(100vw, var(--n_layoutW, 100vw), max(var(--n_chatDefaultW, ${compact}px), calc(var(--n_layoutW, 100vw) * 0.9)))))`,
		});
	},
);

it.each([undefined, 440])(
	'ignores compactDefaultWidth with the gate off and defaultWidth %s',
	(defaultWidth) => {
		failGate('platform-dst-chat-panel-layout');
		render(
			<ChatPanel
				onClose={jest.fn()}
				testId="chat"
				defaultWidth={defaultWidth}
				compactDefaultWidth={360}
			>
				chat
			</ChatPanel>,
		);
		expect(screen.getByTestId('chat')).toHaveStyle({
			'--n_cPnlW': `clamp(320px, ${defaultWidth ?? 400}px, 100vw)`,
			'--n_cPnlOverlayW': `clamp(320px, ${defaultWidth ?? 320}px, min(90vw, 100vw))`,
		});
	},
);

it.each([
	{ width: 600, expected: 360 },
	{ width: 1600, expected: 440 },
	{ width: 360, expected: 360 },
])('allocates the chat default within a $width px Root', ({ width, expected }) => {
	passGate('platform-dst-chat-panel-layout');
	const originalWidth = window.innerWidth;
	window.innerWidth = width;
	const matchMedia = window.matchMedia;
	jest.spyOn(window, 'matchMedia').mockImplementation((query) => ({
		...matchMedia(query),
		matches: width >= 1024,
	}));
	jest.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(width);
	try {
		render(
			<Root>
				<Main>main</Main>
				<ChatPanel onClose={jest.fn()} testId="chat" defaultWidth={440} compactDefaultWidth={360}>
					chat
				</ChatPanel>
			</Root>,
		);
		expect(screen.getByTestId('chat')).toHaveStyle({ '--n_cPnlW': `${expected}px` });
	} finally {
		window.innerWidth = originalWidth;
		jest.restoreAllMocks();
	}
});

it.each([false, true])('keeps the Chat rail inside the panel with layout gate %s', (enabled) => {
	if (enabled) {
		passGate('platform-dst-chat-panel-layout');
	} else {
		failGate('platform-dst-chat-panel-layout');
	}
	render(
		<ChatPanel onClose={jest.fn()}>
			<PanelSplitter label="Resize chat" testId="splitter" />
		</ChatPanel>,
	);
	const grabArea = screen.getByTestId('splitter');
	expect(grabArea).toHaveCompiledCss('width', '17px');
	// The decorative rail has no accessible role or label; inspect its compiled styles directly.
	// eslint-disable-next-line testing-library/no-node-access
	expect(grabArea.lastElementChild).toHaveCompiledCss('inset-inline-start', '9px');
});
