import React, { forwardRef } from 'react';

import { UNSAFE_useMediaQuery } from '@atlaskit/primitives/compiled/use-media-query';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';
import { screen } from '@atlassian/testing-library/screen';
import { fireEvent, render } from '@atlassian/testing-library/testing-library/react';

import { Popup as CompositionalPopup } from '../../compositional/popup';
import { PopupContent } from '../../compositional/popup-content';
import { PopupTrigger } from '../../compositional/popup-trigger';
import { Popup } from '../../popup';
import { type PopupComponentProps, type TriggerProps } from '../../types';

jest.mock('@atlaskit/primitives/compiled/use-media-query');

const mockUseMediaQuery = UNSAFE_useMediaQuery as jest.Mock;

afterEach(() => {
	jest.clearAllMocks();
});

const testId = 'popup';

function setIsBelowSm({ isBelowSm }: { isBelowSm: boolean }): void {
	mockUseMediaQuery.mockReturnValue({ matches: isBelowSm });
}

function trigger({
	ref,
	'aria-controls': ariaControls,
	'aria-expanded': ariaExpanded,
	'aria-haspopup': ariaHasPopup,
}: TriggerProps) {
	return (
		<button
			type="button"
			ref={ref}
			aria-controls={ariaControls}
			aria-expanded={ariaExpanded}
			aria-haspopup={ariaHasPopup}
		>
			Trigger
		</button>
	);
}

function content() {
	return <button type="button">Inside</button>;
}

function ClassicPopup({ onClose }: { onClose?: () => void }) {
	return (
		<Popup
			appearance="UNSAFE_modal-below-sm"
			isOpen
			onClose={onClose}
			role="dialog"
			label="Flyout"
			testId={testId}
			trigger={trigger}
			content={content}
		/>
	);
}

function getContainer(): HTMLElement {
	return screen.getByTestId(`${testId}--container`);
}

function pressBackdrop({ dialog }: { dialog: HTMLElement }): void {
	fireEvent.pointerDown(dialog);
	fireEvent.pointerUp(dialog);
	fireEvent.click(dialog);
}

describe('Popup top-layer: UNSAFE_modal-below-sm', () => {
	it('renders a modal dialog below sm, not a popover', () => {
		passGate('platform-dst-top-layer');
		setIsBelowSm({ isBelowSm: true });

		render(<ClassicPopup onClose={jest.fn()} />);

		const container = getContainer();
		expect(container).toBeInstanceOf(HTMLDialogElement);
		expect(container).toHaveAttribute('open');
		expect(container).not.toHaveAttribute('popover');
		expect(container).toHaveAccessibleName('Flyout');
		expect(container).toContainElement(screen.getByTestId(testId));
		expect(screen.getByRole('button', { name: 'Trigger' })).toHaveAttribute(
			'aria-controls',
			container.id,
		);
	});

	it('asks onClose with a keyboard event on Escape', () => {
		passGate('platform-dst-top-layer');
		setIsBelowSm({ isBelowSm: true });
		const onClose = jest.fn();

		render(<ClassicPopup onClose={onClose} />);
		fireEvent.keyDown(screen.getByRole('button', { name: 'Inside' }), { key: 'Escape' });

		expect(onClose).toHaveBeenCalledTimes(1);
		expect(onClose).toHaveBeenCalledWith(expect.any(KeyboardEvent));
		// Ask first: the popup closes only when `isOpen` becomes `false`.
		expect(getContainer()).toHaveAttribute('open');
	});

	it('asks onClose with a click event on a backdrop press', () => {
		passGate('platform-dst-top-layer');
		setIsBelowSm({ isBelowSm: true });
		const onClose = jest.fn();

		render(<ClassicPopup onClose={onClose} />);
		pressBackdrop({ dialog: getContainer() });

		expect(onClose).toHaveBeenCalledTimes(1);
		const [event] = onClose.mock.calls[0];
		expect(event).toBeInstanceOf(MouseEvent);
		expect(event.type).toBe('click');
	});

	it('stays open on Escape and a backdrop press without onClose', () => {
		passGate('platform-dst-top-layer');
		setIsBelowSm({ isBelowSm: true });

		render(<ClassicPopup />);
		fireEvent.keyDown(screen.getByRole('button', { name: 'Inside' }), { key: 'Escape' });
		pressBackdrop({ dialog: getContainer() });

		expect(getContainer()).toHaveAttribute('open');
	});

	it('renders the popover at sm and above', () => {
		passGate('platform-dst-top-layer');
		setIsBelowSm({ isBelowSm: false });

		render(<ClassicPopup onClose={jest.fn()} />);

		const container = getContainer();
		expect(container).not.toBeInstanceOf(HTMLDialogElement);
		expect(container).toHaveAttribute('popover');
	});

	it('renders a modal dialog below sm with the compositional API', () => {
		passGate('platform-dst-top-layer');
		setIsBelowSm({ isBelowSm: true });

		render(
			<CompositionalPopup isOpen>
				<PopupTrigger>{trigger}</PopupTrigger>
				<PopupContent
					appearance="UNSAFE_modal-below-sm"
					onClose={jest.fn()}
					role="dialog"
					titleId="flyout-title"
					testId={testId}
				>
					{() => <span id="flyout-title">Flyout title</span>}
				</PopupContent>
			</CompositionalPopup>,
		);

		const container = getContainer();
		expect(container).toBeInstanceOf(HTMLDialogElement);
		expect(container).toHaveAttribute('open');
		expect(container).toHaveAccessibleName('Flyout title');
	});

	it('renders a custom popupComponent in the modal dialog below sm', () => {
		passGate('platform-dst-top-layer');
		setIsBelowSm({ isBelowSm: true });
		const CustomContainer = forwardRef<HTMLDivElement, PopupComponentProps>(
			({ children, 'data-testid': dataTestId }, ref) => (
				<div ref={ref} data-testid={dataTestId}>
					{children}
				</div>
			),
		);

		render(
			<Popup
				appearance="UNSAFE_modal-below-sm"
				isOpen
				onClose={jest.fn()}
				testId={testId}
				popupComponent={CustomContainer}
				trigger={trigger}
				content={content}
			/>,
		);

		expect(getContainer()).toBeInstanceOf(HTMLDialogElement);
		expect(getContainer()).toContainElement(screen.getByTestId(testId));
	});

	it('does not render a dialog below sm with the flag off', () => {
		failGate('platform-dst-top-layer');
		setIsBelowSm({ isBelowSm: true });

		render(<ClassicPopup onClose={jest.fn()} />);

		expect(getContainer()).not.toBeInstanceOf(HTMLDialogElement);
		expect(screen.getByRole('button', { name: 'Inside' })).toBeInTheDocument();
	});
});
