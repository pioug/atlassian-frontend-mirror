import React from 'react';

import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { replaceRaf } from 'raf-stub';

import { Popper } from '@atlaskit/popper/main';
import { getTestEmojiResource } from '@atlaskit/util-data-test/get-test-emoji-resource';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { mockReactDomWarningGlobal, renderWithIntl } from '../__tests__/_testing-library';
import { DefaultReactions } from '../shared/constants';
import { RENDER_BUTTON_TESTID } from './EmojiButton';
import {
	RENDER_REACTIONPICKER_TESTID,
	RENDER_REACTIONPICKERPANEL_TESTID,
	PopperWrapper,
	type PopperWrapperProps,
	ReactionPicker,
} from './ReactionPicker';
import { RENDER_SHOWMORE_TESTID } from './ShowMore';
import { RENDER_TRIGGER_BUTTON_TESTID, RENDER_LIST_ITEM_WRAPPER_TESTID } from './Trigger';

// override requestAnimationFrame letting us execute it when we need
replaceRaf();
function advanceAnimationFrame(): void {
	const frame = window.requestAnimationFrame;
	if ('step' in frame && typeof frame.step === 'function') {
		frame.step();
		return;
	}
	throw new Error('Expected the requestAnimationFrame test stub');
}

// TODO: fix warnings of this test
// the focus involve requestAnimationFrame, better to be stubbed

describe('@atlaskit/reactions/components/ReactionPicker', () => {
	let user: ReturnType<typeof userEvent.setup>;

	beforeEach(() => {
		user = userEvent.setup({ delay: null });
	});

	const renderPicker = (
		onSelection: (emojiId: string) => void = () => {},
		disabled = false,
		onCancel?: () => {},
		isListItem = false,
		hoverableReactionPicker = false,
	) => {
		return (
			<ReactionPicker
				emojiProvider={getTestEmojiResource()}
				onSelection={onSelection}
				allowAllEmojis
				pickerQuickReactionEmojiIds={DefaultReactions}
				disabled={disabled}
				onCancel={onCancel}
				isListItem={isListItem}
				hoverableReactionPicker={hoverableReactionPicker}
			/>
		);
	};
	const animStub = window.cancelAnimationFrame;
	const onSelectionSpy = jest.fn();
	mockReactDomWarningGlobal(
		() => {
			window.cancelAnimationFrame = () => {};
		},
		() => {
			window.cancelAnimationFrame = animStub;
		},
	);

	it('should not have accessibility violations', async () => {
		const { container } = renderWithIntl(renderPicker());
		await expect(container).toBeAccessible();
	});

	it('should render a trigger button', async () => {
		renderWithIntl(renderPicker());
		const triggerPickerButton = await screen.findByLabelText('Add a reaction');

		const btn = triggerPickerButton.closest('button');
		expect(btn).toBeInTheDocument();
	});

	it('should render selector options when trigger button is clicked, and should not auto focus the first emoji', async () => {
		renderWithIntl(renderPicker());
		const triggerPickerButton = await screen.findByLabelText('Add a reaction');

		const btn = triggerPickerButton.closest('button');
		expect(btn).toBeInTheDocument();
		if (btn) {
			user.click(btn);
		}
		const selectorButtons = await screen.findAllByTestId(RENDER_BUTTON_TESTID);
		expect(selectorButtons).toBeDefined();
		expect(selectorButtons.length).toEqual(DefaultReactions.length);
		expect(selectorButtons[0]).not.toHaveFocus();
	});

	it('should render hoverable selector when hoverableReactionPicker is true and reaction trigger is hovered', async () => {
		renderWithIntl(renderPicker(() => {}, false, jest.fn(), true, true));
		const triggerPickerButton = await screen.findByLabelText('Add a reaction');
		expect(triggerPickerButton).toBeInTheDocument();
		user.hover(triggerPickerButton);
		const selectorButtons = await screen.findAllByTestId(RENDER_BUTTON_TESTID);
		expect(selectorButtons).toBeDefined();
		expect(selectorButtons.length).toEqual(DefaultReactions.length);
		expect(selectorButtons[0]).not.toHaveFocus();
	});

	it('should render the hoverable selector when hoverableReactionPicker is true and reaction trigger is clicked', async () => {
		renderWithIntl(renderPicker(() => {}, false, jest.fn(), true, true));
		const triggerPickerButton = await screen.findByLabelText('Add a reaction');
		expect(triggerPickerButton).toBeInTheDocument();
		user.click(triggerPickerButton);
		const selectorButtons = await screen.findAllByTestId(RENDER_BUTTON_TESTID);
		expect(selectorButtons).toBeDefined();
		expect(selectorButtons.length).toEqual(DefaultReactions.length);
		expect(selectorButtons[0]).not.toHaveFocus();
	});

	it('should call "onSelection" when an emoji is selected', async () => {
		renderWithIntl(renderPicker(onSelectionSpy));
		const triggerPickerButton = await screen.findByLabelText('Add a reaction');
		const btn = triggerPickerButton.closest('button');
		expect(btn).toBeInTheDocument();
		if (btn) {
			user.click(btn);
		}

		const selectorButtons = await screen.findAllByTestId(RENDER_BUTTON_TESTID);

		const firstEmoji = selectorButtons[0];
		expect(firstEmoji).toBeInTheDocument();

		// @ts-expect-error - TS2345 - Argument type is not assignable.
		user.click(firstEmoji);
		await waitFor(() => {
			expect(onSelectionSpy).toHaveBeenCalled();
		});
	});

	it('should call "onSelection" when an emoji is selected and also focus the trigger button', async () => {
		const mockOnCancel = jest.fn();
		renderWithIntl(renderPicker(onSelectionSpy, false, mockOnCancel));
		const triggerPickerButton = await screen.getByTestId(RENDER_TRIGGER_BUTTON_TESTID);
		expect(triggerPickerButton).toBeInTheDocument();
		await user.click(triggerPickerButton);
		advanceAnimationFrame();

		const selectorButtons = await screen.findAllByTestId(RENDER_BUTTON_TESTID);
		expect(selectorButtons).toBeDefined();
		const firstEmoji = selectorButtons[0];
		// @ts-expect-error - TS2345 - Argument type is not assignable.
		await user.click(firstEmoji);

		await waitFor(() => {
			expect(onSelectionSpy).toHaveBeenCalled();
		});
		advanceAnimationFrame();
		expect(screen.queryByTestId(RENDER_REACTIONPICKERPANEL_TESTID)).not.toBeInTheDocument();
		expect(triggerPickerButton).toHaveFocus();
	});

	it('should disable trigger', async () => {
		renderWithIntl(renderPicker(onSelectionSpy, true));

		const triggerPickerButton = screen.getByLabelText('Add a reaction').closest('button');
		expect(triggerPickerButton).toBeInTheDocument();
		if (triggerPickerButton) {
			const prop = triggerPickerButton.getAttribute('disabled');
			expect(prop).toBeDefined();
		}
	});

	it('should close emoji picker when `ESC` is pressed', async () => {
		const mockOnCancel = jest.fn();
		renderWithIntl(renderPicker(undefined, false, mockOnCancel));
		const triggerPickerButton = await screen.getByTestId(RENDER_TRIGGER_BUTTON_TESTID);
		expect(triggerPickerButton).toBeInTheDocument();
		await user.click(triggerPickerButton);
		advanceAnimationFrame();
		const selectorButtons = await screen.findAllByTestId(RENDER_BUTTON_TESTID);
		expect(selectorButtons).toBeDefined();
		const firstEmoji = selectorButtons[0];
		// @ts-expect-error - TS18048 - Value is possibly undefined.
		firstEmoji.focus();

		// esc to close the popup
		await user.keyboard('{Esc}');
		advanceAnimationFrame();
		expect(mockOnCancel).toHaveBeenCalled();
		expect(screen.queryByTestId(RENDER_REACTIONPICKERPANEL_TESTID)).not.toBeInTheDocument();
		// should focus on trigger button when esc
		expect(triggerPickerButton).toHaveFocus();
	});

	it('should trap focus within reaction picker', async () => {
		renderWithIntl(renderPicker());

		const triggerPickerButton = await screen.getByTestId(RENDER_TRIGGER_BUTTON_TESTID);
		expect(triggerPickerButton).toBeInTheDocument();
		await user.click(triggerPickerButton);
		advanceAnimationFrame();

		// should show default reaction emojis
		const selectorButtons = await screen.findAllByTestId(RENDER_BUTTON_TESTID);
		expect(selectorButtons).toBeDefined();

		// should not auto focus first element
		expect(selectorButtons[0]).not.toHaveFocus();

		// tab to focus on first element
		await user.tab();
		expect(selectorButtons[0]).toHaveFocus();

		// shift tab should focus on last element
		await user.tab({
			shift: true,
		});
		const showMoreButton = await screen.getByTestId(RENDER_SHOWMORE_TESTID);
		expect(showMoreButton).toHaveFocus();
	});

	it('should render the trigger inside of a list item when `isListItem` is set to true', async () => {
		renderWithIntl(renderPicker(() => {}, false, jest.fn(), true));

		const listWrapper = await screen.getByTestId(RENDER_LIST_ITEM_WRAPPER_TESTID);
		expect(listWrapper).toBeInTheDocument();
	});

	describe('reading order (a11y_reactions_reading_order gates)', () => {
		it('renders the picker panel in a portal outside the picker wrapper when both gates are OFF', async () => {
			failGate('a11y_reactions_reading_order');
			failGate('a11y_reactions_reading_order_other_apps');
			renderWithIntl(renderPicker());
			const triggerButton = await screen.getByTestId(RENDER_TRIGGER_BUTTON_TESTID);

			await user.click(triggerButton);
			await screen.findAllByTestId(RENDER_BUTTON_TESTID);

			const wrapper = screen.getByTestId(RENDER_REACTIONPICKER_TESTID);
			const panel = screen.getByTestId(RENDER_REACTIONPICKERPANEL_TESTID);
			expect(wrapper).not.toContainElement(panel);
		});

		it('renders the picker panel inline after the trigger inside the picker wrapper when the original gate is ON', async () => {
			passGate('a11y_reactions_reading_order');
			renderWithIntl(renderPicker());
			const triggerButton = await screen.getByTestId(RENDER_TRIGGER_BUTTON_TESTID);

			await user.click(triggerButton);
			await screen.findAllByTestId(RENDER_BUTTON_TESTID);

			const wrapper = screen.getByTestId(RENDER_REACTIONPICKER_TESTID);
			const panel = screen.getByTestId(RENDER_REACTIONPICKERPANEL_TESTID);
			expect(wrapper).toContainElement(panel);
		});

		it('renders the picker panel inline after the trigger inside the picker wrapper when only the other apps gate is ON', async () => {
			failGate('a11y_reactions_reading_order');
			passGate('a11y_reactions_reading_order_other_apps');
			renderWithIntl(renderPicker());
			const triggerButton = await screen.getByTestId(RENDER_TRIGGER_BUTTON_TESTID);

			await user.click(triggerButton);
			await screen.findAllByTestId(RENDER_BUTTON_TESTID);

			const wrapper = screen.getByTestId(RENDER_REACTIONPICKER_TESTID);
			const panel = screen.getByTestId(RENDER_REACTIONPICKERPANEL_TESTID);
			expect(wrapper).toContainElement(panel);
		});
	});

	describe('aria-owns', () => {
		it('should NOT add aria-owns to trigger button when picker is closed', async () => {
			renderWithIntl(renderPicker());
			const triggerButton = await screen.getByTestId(RENDER_TRIGGER_BUTTON_TESTID);
			// picker is closed initially
			expect(triggerButton).not.toHaveAttribute('aria-owns');
		});

		it('should add aria-owns to trigger button when picker is open', async () => {
			renderWithIntl(renderPicker());
			const triggerButton = await screen.getByTestId(RENDER_TRIGGER_BUTTON_TESTID);

			// open the picker
			await user.click(triggerButton);
			await screen.findAllByTestId(RENDER_BUTTON_TESTID);

			// aria-owns should point to the picker panel id
			expect(triggerButton).toHaveAttribute('aria-owns', 'emoji-picker');
		});

		it('should remove aria-owns from trigger button when picker is closed after being opened', async () => {
			renderWithIntl(renderPicker());
			const triggerButton = await screen.getByTestId(RENDER_TRIGGER_BUTTON_TESTID);

			// open the picker
			await user.click(triggerButton);
			await screen.findAllByTestId(RENDER_BUTTON_TESTID);
			expect(triggerButton).toHaveAttribute('aria-owns', 'emoji-picker');

			// close the picker
			await user.click(triggerButton);
			await waitFor(() => {
				expect(screen.queryByTestId(RENDER_REACTIONPICKERPANEL_TESTID)).not.toBeInTheDocument();
			});
			expect(triggerButton).not.toHaveAttribute('aria-owns');
		});
	});

	it('reports the emoji ID and quick-selector source when a quick reaction is chosen', async () => {
		const onSelection = jest.fn();
		renderWithIntl(renderPicker(onSelection, false, jest.fn(), false, true));

		await user.click(screen.getByTestId(RENDER_TRIGGER_BUTTON_TESTID));
		const [firstEmoji] = await screen.findAllByTestId(RENDER_BUTTON_TESTID);
		// @ts-expect-error - TS2345 - Argument type is not assignable.
		await user.click(firstEmoji);

		// @ts-expect-error - TS2532 - Object is possibly undefined.
		expect(onSelection).toHaveBeenCalledWith(DefaultReactions[0].id, 'quickSelector');
		expect(screen.queryByTestId(RENDER_REACTIONPICKERPANEL_TESTID)).not.toBeInTheDocument();
	});

	it('keeps the hover tray open while moving into it and closes it after leaving', async () => {
		jest.useFakeTimers({ doNotFake: ['requestAnimationFrame', 'cancelAnimationFrame'] });
		try {
			const hoverDelay = 50;
			renderWithIntl(
				<ReactionPicker
					emojiProvider={getTestEmojiResource()}
					onSelection={jest.fn()}
					pickerQuickReactionEmojiIds={DefaultReactions}
					hoverableReactionPicker
					hoverableReactionPickerDelay={hoverDelay}
				/>,
			);

			await user.hover(screen.getByTestId(RENDER_TRIGGER_BUTTON_TESTID));
			act(() => jest.advanceTimersByTime(hoverDelay));

			const panel = screen.getByTestId(RENDER_REACTIONPICKERPANEL_TESTID);
			const [emojiButton] = within(panel).getAllByTestId(RENDER_BUTTON_TESTID);
			// @ts-expect-error - TS2345 - Argument type is not assignable.
			await user.hover(emojiButton);
			act(() => jest.advanceTimersByTime(hoverDelay));

			expect(panel).toBeInTheDocument();

			// @ts-expect-error - TS2345 - Argument type is not assignable.
			await user.unhover(emojiButton);
			act(() => jest.advanceTimersByTime(hoverDelay));
			expect(panel).not.toBeInTheDocument();
		} finally {
			jest.useRealTimers();
		}
	});
});

// Only want to mock this for the PopperWrapper test
jest.mock('@atlaskit/popper/main', () => ({
	...jest.requireActual('@atlaskit/popper/main'),
	Popper: jest.fn(({ children }) => children({ ref: jest.fn(), style: {}, update: jest.fn() })),
}));

const mockRenderPopperWrapper = (settings: PopperWrapperProps['settings'], isOpen: boolean) => {
	return renderWithIntl(
		<PopperWrapper settings={settings} isOpen={isOpen} triggerRef={null} onClose={jest.fn()}>
			<div>Mock children</div>
		</PopperWrapper>,
	);
};

const popperWrapperProps: PopperWrapperProps['settings'] = {
	showFullPicker: true,
	popperPlacement: 'bottom-start',
};

describe('PopperWrapper', () => {
	it('should use bottom-start placement when placement is bottom-start', async () => {
		mockRenderPopperWrapper(popperWrapperProps, true);
		expect(Popper).toHaveBeenCalledWith(
			expect.objectContaining({ placement: 'bottom-start' }),
			expect.anything(),
		);
	});

	describe('offset', () => {
		it('should pass the 4px picker gap as offset with the top layer', () => {
			passGate('platform-dst-top-layer');
			mockRenderPopperWrapper(popperWrapperProps, true);
			expect(jest.mocked(Popper).mock.lastCall?.[0]).toEqual(
				expect.objectContaining({ offset: [0, 4] }),
			);
		});

		it('should pass no offset without the top layer', () => {
			failGate('platform-dst-top-layer');
			mockRenderPopperWrapper(popperWrapperProps, true);
			expect(jest.mocked(Popper).mock.lastCall?.[0]).toEqual(
				expect.objectContaining({ offset: undefined }),
			);
		});
	});

	describe('dialog role', () => {
		it('should expose the panel as a labelled non-modal dialog', async () => {
			mockRenderPopperWrapper(popperWrapperProps, true);
			const panel = await screen.findByRole('dialog', { name: 'Add reactions' });
			const heading = screen.getByRole('heading', { level: 2, name: 'Add reactions' });

			expect(panel).toHaveAttribute('data-testid', RENDER_REACTIONPICKERPANEL_TESTID);
			expect(panel).toHaveAttribute('role', 'dialog');
			expect(panel).not.toHaveAttribute('aria-label');
			expect(panel).toHaveAttribute('aria-modal', 'false');
			expect(panel).toHaveAttribute('aria-labelledby', heading.id);
			expect(heading).toHaveAttribute('id', 'emoji-picker-label');
		});
	});
});
