import React from 'react';

import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';
import { render } from '@atlassian/testing-library/render';
import { screen } from '@atlassian/testing-library/screen';

import { ChatPanel } from '../../chat-panel';
import { layoutAreaStateContexts } from '../../layout-area-state-contexts';
import { Root } from '../../root';

let mockMotionState = 'entering';
const mockMotionRef = jest.fn();
jest.mock('@atlaskit/motion/entering/use-motion', () => {
	const { createContext, useContext } = jest.requireActual('react');
	// Lets a test give each ChatPanel its own state, as ExitingPersistence does.
	const MockMotionState = createContext(undefined);
	return {
		MockMotionState,
		useMotion: () => ({
			state: useContext(MockMotionState) ?? mockMotionState,
			ref: mockMotionRef,
		}),
	};
});

beforeEach(() => {
	mockMotionState = 'entering';
});

afterEach(() => jest.restoreAllMocks());

it.each([true, false])('publishes motion only with its gate enabled: %s', (enabled) => {
	if (enabled) {
		passGate('platform-dst-motion-uplift-panel');
	} else {
		failGate('platform-dst-motion-uplift-panel');
	}
	const layout = (open = true) => (
		<Root testId="root">
			{open && (
				<ChatPanel onClose={jest.fn()} testId="chat">
					chat
				</ChatPanel>
			)}
		</Root>
	);
	const { rerender } = render(layout());
	const root = screen.getByTestId('root');
	if (enabled) {
		expect(root).toHaveAttribute('data-layout-chat-phase', 'entering');
	} else {
		expect(root).not.toHaveAttribute('data-layout-chat-phase');
	}
	mockMotionState = 'visible';
	rerender(layout());
	expect(root).not.toHaveAttribute('data-layout-chat-phase');
	mockMotionState = 'exiting';
	rerender(layout());
	if (enabled) {
		expect(root).toHaveAttribute('data-layout-chat-phase', 'exiting');
		expect(root).toHaveAttribute('data-layout-chat-mode', 'exiting');
		expect(screen.getByTestId('chat')).toHaveAttribute('inert');
	} else {
		expect(root).not.toHaveAttribute('data-layout-chat-phase');
		expect(screen.getByTestId('chat')).not.toHaveAttribute('inert');
	}
	rerender(layout(false));
	expect(root).not.toHaveAttribute('data-layout-chat-phase');
	expect(root).not.toHaveAttribute('data-layout-chat-mode');
	expect(root.style.getPropertyValue('--n_chatExitW')).toBe('');
});

it('keeps the measured inline exit width when allocation switches to overlay', () => {
	passGate('platform-dst-motion-uplift-panel');
	const computedStyle = window.getComputedStyle;
	jest.spyOn(window, 'getComputedStyle').mockImplementation((element) => {
		const style = computedStyle(element);
		return element.getAttribute('data-testid') === 'chat'
			? { ...style, gridArea: 'chat-panel', getPropertyValue: style.getPropertyValue.bind(style) }
			: style;
	});
	jest
		.spyOn(HTMLElement.prototype, 'getBoundingClientRect')
		.mockReturnValue({ width: 440 } as DOMRect);
	const SizingProvider = layoutAreaStateContexts['chat-panel'].Provider;
	const layout = (mode: 'inline' | 'overlay', width: number) => (
		<Root testId="root">
			<SizingProvider value={{ mode, width, minWidth: 320 }}>
				<ChatPanel onClose={jest.fn()} testId="chat">
					chat
				</ChatPanel>
			</SizingProvider>
		</Root>
	);
	const { rerender } = render(layout('inline', 440));
	const root = screen.getByTestId('root');
	expect(root.style.getPropertyValue('--n_chatExitW')).toBe('');
	mockMotionState = 'exiting';
	rerender(layout('overlay', 320));
	expect(root).toHaveAttribute('data-layout-chat-mode', 'exiting');
	expect(root.style.getPropertyValue('--n_chatExitW')).toBe('440px');
	expect(screen.getByTestId('chat').style.getPropertyValue('--n_chatMotionW')).toBe('440px');
});

it('keeps the replacement panel layout when the exiting panel unmounts', () => {
	passGate('platform-dst-motion-uplift-panel');
	const { MockMotionState } = jest.requireMock('@atlaskit/motion/entering/use-motion');
	const SizingProvider = layoutAreaStateContexts['chat-panel'].Provider;
	const layout = (isOldPanelExiting: boolean) => (
		<Root testId="root">
			<SizingProvider value={{ mode: 'inline', width: 400, minWidth: 320 }}>
				{isOldPanelExiting && (
					<MockMotionState.Provider key="old" value="exiting">
						<ChatPanel onClose={jest.fn()}>old</ChatPanel>
					</MockMotionState.Provider>
				)}
				<MockMotionState.Provider key="new" value="visible">
					<ChatPanel onClose={jest.fn()}>new</ChatPanel>
				</MockMotionState.Provider>
			</SizingProvider>
		</Root>
	);
	const { rerender } = render(layout(true));
	const root = screen.getByTestId('root');
	expect(root).toHaveAttribute('data-layout-chat-mode', 'inline');
	expect(root.style.getPropertyValue('--n_chatManagedWidth')).toBe('400px');

	rerender(layout(false));
	expect(root).toHaveAttribute('data-layout-chat-mode', 'inline');
	expect(root.style.getPropertyValue('--n_chatManagedWidth')).toBe('400px');
});
