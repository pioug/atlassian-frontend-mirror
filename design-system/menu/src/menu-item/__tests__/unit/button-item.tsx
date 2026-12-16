/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { css, jsx } from '@compiled/react';
import { fireEvent, render, screen } from '@testing-library/react';
import { bind } from 'bind-event-listener';

import InteractionContext, { type InteractionContextType } from '@atlaskit/interaction-context';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import ButtonItem from '../../button-item';

window.requestAnimationFrame = (cb) => {
	cb(-1);
	return -1;
};

// eslint-disable-next-line @atlassian/a11y/require-jest-coverage
describe('<ButtonItem />', () => {
	it('should callback on click', () => {
		const callback = jest.fn();
		render(
			<ButtonItem onClick={callback} testId="target">
				Hello world
			</ButtonItem>,
		);

		fireEvent.click(screen.getByTestId('target'));

		expect(callback).toHaveBeenCalled();
	});

	it('should call UFO interaction metrics on click', () => {
		failGate('platform_ufo_pending_press');
		const mockTraceInteraction = jest.fn();
		const confirmPendingPress = jest.fn();
		const mockHold = jest.fn();

		const context: InteractionContextType = {
			hold: mockHold,
			tracePress: mockTraceInteraction,
			confirmPendingPress,
		};

		const interactionName = 'ufo-interaction-name';

		render(
			<InteractionContext.Provider value={context}>
				<ButtonItem interactionName={interactionName} testId="target">
					Hello world
				</ButtonItem>
				,
			</InteractionContext.Provider>,
		);

		fireEvent.click(screen.getByTestId('target'));
		expect(mockTraceInteraction).toHaveBeenCalledTimes(1);
		expect(mockTraceInteraction).toHaveBeenCalledWith(interactionName, expect.any(Number));
		expect(confirmPendingPress).not.toHaveBeenCalled();
	});

	it('starts the press before native click and confirms before the caller’s click handler', () => {
		passGate('platform_ufo_pending_press');
		const tracePress = jest.fn();
		const confirmPendingPress = jest.fn();
		const onClickCapture = jest.fn();
		const onClick = jest.fn();
		const onNativeClick = jest.fn((event: MouseEvent) => event.timeStamp);

		render(
			<InteractionContext.Provider value={{ hold: jest.fn(), tracePress, confirmPendingPress }}>
				<ButtonItem interactionName="open-menu" onClickCapture={onClickCapture} onClick={onClick}>
					Open menu
				</ButtonItem>
			</InteractionContext.Provider>,
		);

		const button = screen.getByRole('button', { name: 'Open menu' });
		const unbind = bind(button, { type: 'click', listener: onNativeClick });
		fireEvent.click(button);
		unbind();

		// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
		const timestamp = onNativeClick.mock.results[0].value;
		expect(tracePress).toHaveBeenCalledTimes(1);
		expect(tracePress).toHaveBeenCalledWith('open-menu', timestamp, { pending: true });
		expect(confirmPendingPress).toHaveBeenCalledTimes(1);
		expect(confirmPendingPress).toHaveBeenCalledWith('open-menu', timestamp);
		expect(tracePress.mock.invocationCallOrder[0]).toBeLessThan(
			// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
			onClickCapture.mock.invocationCallOrder[0],
		);
		expect(onClickCapture.mock.invocationCallOrder[0]).toBeLessThan(
			// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
			onNativeClick.mock.invocationCallOrder[0],
		);
		expect(onNativeClick.mock.invocationCallOrder[0]).toBeLessThan(
			// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
			confirmPendingPress.mock.invocationCallOrder[0],
		);
		expect(confirmPendingPress.mock.invocationCallOrder[0]).toBeLessThan(
			// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
			onClick.mock.invocationCallOrder[0],
		);
	});

	// The purpose of this test is to confirm that this functionality still
	// works as expected. We **do not** want people to use this. You can see
	// that TS throws that `css` doesn't exist in the allowed props. This is
	// desired and expected.
	//
	// TL;DR: we don't want you to use it (type fail), but if you're already using it, it should work
	it('should override styles without stripping them', () => {
		const hackStyles = css({
			backgroundColor: 'red',
		});

		render(
			<ButtonItem css={hackStyles} testId="link">
				Hello world
			</ButtonItem>,
		);

		expect(screen.getByTestId('link')).toHaveCompiledCss({ backgroundColor: 'red' });
		expect(screen.getByTestId('link')).toHaveCompiledCss({ color: 'currentColor' });
	});

	// This behaviour exists only as a side effect for spread props.
	// When we remove the ability for spread props in a future major version
	// This test can be deleted.
	it('should take a data-testid directly', () => {
		render(<ButtonItem data-testid="link">Hello world</ButtonItem>);

		expect(screen.getByTestId('link')).toBeInTheDocument();
	});

	it('should not gain focus on mouse down when it had no initial focus', () => {
		render(
			<div>
				<button type="button" data-testid="focused-button">
					Button
				</button>
				<ButtonItem testId="target">Hello world</ButtonItem>,
			</div>,
		);

		screen.getByTestId('focused-button').focus();
		expect(screen.getByTestId('focused-button')).toHaveFocus();
		const allowed: boolean = fireEvent.mouseDown(screen.getByTestId('target'));

		// target didn't get focus
		expect(screen.getByTestId('target')).not.toHaveFocus();
		// mousedown event not prevented
		expect(allowed).toBe(true);
	});

	it('should persist focus if it was focused during mouse down', () => {
		render(<ButtonItem testId="target">Hello world</ButtonItem>);

		screen.getByTestId('target').focus();
		fireEvent.mouseDown(screen.getByTestId('target'));
		expect(screen.getByTestId('target')).toHaveFocus();
	});

	it('should callback to user supplied mouse down prop', () => {
		const onMouseDown = jest.fn();
		render(
			<ButtonItem onMouseDown={onMouseDown} testId="target">
				Hello world
			</ButtonItem>,
		);

		fireEvent.mouseDown(screen.getByTestId('target'));

		expect(onMouseDown).toHaveBeenCalled();
	});

	it('should not callback on click when disabled', () => {
		const callback = jest.fn();
		render(
			<ButtonItem isDisabled onClick={callback} testId="target">
				Hello world
			</ButtonItem>,
		);

		fireEvent.click(screen.getByTestId('target'));

		expect(callback).not.toHaveBeenCalled();
	});

	it('should convey selected state to screen readers using aria-current', () => {
		render(<ButtonItem isSelected>Hello world</ButtonItem>);

		expect(screen.getByRole('button')).toHaveAttribute('aria-current', 'true');
	});

	it('should not set a focus text colour, so a consumer colour still applies on focus', () => {
		render(<ButtonItem testId="target">Hello world</ButtonItem>);

		expect(screen.getByTestId('target')).not.toHaveCompiledCss('color', 'currentColor', {
			target: ':focus',
		});
	});
});
