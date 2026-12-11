import React from 'react';

import { createEvent, fireEvent, render, type RenderResult, within } from '@testing-library/react';
import { screen } from '@testing-library/react';

import { FabricChannel } from '@atlaskit/analytics-listeners/types';
import AnalyticsListener from '@atlaskit/analytics-next/AnalyticsListener';
import type { UIAnalyticsEventHandler } from '@atlaskit/analytics-next/UIAnalyticsEvent';
import CrossIcon from '@atlaskit/icon/core/cross';
import AnnotateIcon from '@atlaskit/icon/core/edit';

import { type CardAction } from '../../../../../actions';
import { CardActionButton } from '../../cardActionButton-compiled';
import { CardActionsView } from '../../cardActionsView';

describe('CardActions', () => {
	const openAction = {
		label: 'Open',
		handler: jest.fn(),
	};
	const closeAction = {
		label: 'Close',
		handler: jest.fn(),
	};
	const annotateAction = {
		label: 'Annotate',
		handler: jest.fn(),
		icon: <AnnotateIcon label="annotate" />,
	};
	const deleteAction = {
		label: 'Delete',
		handler: jest.fn(),
		icon: <CrossIcon color="currentColor" label="delete" />,
	};
	const actionButtonTestId = 'media-card-primary-action';
	const dropdownItemsTestId = 'media-card-actions-menu-item';
	const menuActions = [openAction, closeAction, annotateAction, deleteAction];

	const openDropdownMenuIfExists = (card: RenderResult) => {
		const moreButton = card.queryByLabelText('more')?.closest('button');
		moreButton && fireEvent.click(moreButton);
	};

	const setup = (
		actions: CardAction[],
		triggerColor?: string,
		analyticsHandler?: UIAnalyticsEventHandler,
	) => {
		const TheCardActionsView = () => (
			<CardActionsView filename="test.jpg" actions={actions} triggerColor={triggerColor} />
		);
		const card = render(
			analyticsHandler ? (
				<AnalyticsListener channel={FabricChannel.media} onEvent={analyticsHandler}>
					<TheCardActionsView />
				</AnalyticsListener>
			) : (
				<TheCardActionsView />
			),
		);
		openDropdownMenuIfExists(card);

		const iconButtons = card.queryAllByTestId(actionButtonTestId);
		const dropdownMenu = screen.queryByTestId('media-card-actions-menu--content');
		const dropdownItems = card.queryAllByTestId(dropdownItemsTestId);

		return {
			card,
			iconButtons,
			dropdownMenu,
			dropdownItems,
		};
	};

	it('should capture and report a11y violations', async () => {
		const onToggle = jest.fn();
		const { container } = render(<CardActionsView actions={menuActions} onToggle={onToggle} />);

		await expect(container).toBeAccessible();
	});

	it('should render nothing given no actions', () => {
		const { card } = setup([]);

		expect(card.queryByTestId('prevent-click-through')).toBeNull();
	});

	/* Disabled because Dropdown now defers rendering children until layer is positioned. Integration test will replace these https://ecosystem.atlassian.net/browse/AK-5183
  it('should render only dropdown menu given one action with no icon', () => {
    const { iconButtons, dropdownMenu, dropdownItems } = setup([openAction]);

    expect(iconButtons).toHaveLength(0);
    expect(dropdownMenu).toHaveLength(1);
    expect(dropdownItems).toHaveLength(1);
    expect(dropdownItems.prop('children')).toEqual(openAction.label);

    expect(openAction.handler).not.toHaveBeenCalled();
  });

  it('should render only dropdown menu given multiple actions with no icon', () => {
    const { iconButtons, dropdownMenu, dropdownItems } = setup([
      openAction,
      closeAction,
    ]);

    expect(iconButtons).toHaveLength(0);
    expect(dropdownMenu).toHaveLength(1);
    expect(dropdownItems).toHaveLength(2);
  });
  */
	it('should render only icon button given one action with an icon', () => {
		const triggerColor = 'red';
		const { iconButtons, dropdownMenu, dropdownItems } = setup([annotateAction], triggerColor);

		expect(iconButtons).toHaveLength(1);
		const actionButton = iconButtons[0];
		// @ts-expect-error - TS2345 - Argument of type 'HTMLElement | undefined' is not assignable to parameter of type 'HTMLElement'.
		const actionButtonIcon = within(actionButton).getByRole('img');
		expect(actionButtonIcon).toBeTruthy();
		// @ts-expect-error - TS18048 - 'actionButton' is possibly 'undefined'.
		expect(actionButton.style.color).toEqual(triggerColor);

		expect(dropdownMenu).toBeNull();
		expect(dropdownItems).toHaveLength(0);
	});

	it('should render two icon button given two actions with an icon', () => {
		const { iconButtons, dropdownMenu, dropdownItems } = setup([annotateAction, deleteAction]);

		expect(iconButtons).toHaveLength(2);
		expect(dropdownMenu).toBeNull();
		expect(dropdownItems).toHaveLength(0);
	});

	it('should add a label on the button of icon', () => {
		const { iconButtons } = setup([annotateAction, deleteAction]);

		expect(iconButtons).toHaveLength(2);
		expect(iconButtons[0]).toHaveAccessibleName('test.jpg — Annotate');
		expect(iconButtons[1]).toHaveAccessibleName('test.jpg — Delete');
	});

	/* Disabled because Dropdown now defers rendering children until layer is positioned. Integration test will replace these https://ecosystem.atlassian.net/browse/AK-5183
  it('should render one icon button and a dropdown menu given more than two actions', () => {
    const { iconButtons, dropdownMenu, dropdownItems } = setup(menuActions);

    expect(iconButtons).toHaveLength(1);
    expect(dropdownMenu).toHaveLength(1);
    expect(dropdownItems).toHaveLength(3);
  });
  */

	it('should call onToggle callback when dropdown menu trigger is clicked', () => {
		const onToggle = jest.fn();
		const card = render(<CardActionsView actions={menuActions} onToggle={onToggle} />);
		openDropdownMenuIfExists(card);

		expect(onToggle).toHaveBeenCalled();
	});

	it('should call action handler when icon button is pressed', () => {
		const triggerColor = 'green';
		const { iconButtons } = setup([annotateAction], triggerColor);

		// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
		iconButtons[0].click();

		expect(annotateAction.handler).toHaveBeenCalled();
	});
	/* Disabled because Dropdown now defers rendering children until layer is positioned. Integration test will replace these https://ecosystem.atlassian.net/browse/AK-5183
  it('should call action handler when item is pressed', () => {
    const triggerColor = 'some-color-string';
    const { dropdownItems } = setup([openAction], triggerColor);

    dropdownItems.simulate('click');

    expect(openAction.handler).toHaveBeenCalled();
  });
  */

	it('should pass supplied trigger color to dropdown menu trigger when there are multiple actions', async () => {
		const triggerColor = 'green';
		const { card } = setup(menuActions, triggerColor);
		const moreButton = card.getByLabelText('more').closest('div');

		fireEvent.click(moreButton!);

		const actions = screen.getAllByTestId(actionButtonTestId);
		actions.forEach((action) => {
			expect(action.style.color).toEqual(triggerColor);
		});
	});

	it('should pass supplied trigger color to delete button when there is a single action', () => {
		const triggerColor = 'blue';
		const { iconButtons } = setup([deleteAction], triggerColor);

		iconButtons.forEach((iconButton) => {
			expect(iconButton.style.color).toEqual(triggerColor);
		});
	});

	it('should prevent default of mousedown event to avoid changing currently focused element', () => {
		const { iconButtons } = setup([annotateAction], 'pink');

		// @ts-expect-error - TS2345 - Argument of type 'HTMLElement | undefined' is not assignable to parameter of type 'Document | Element | Node | Window'.
		const mockEvent = createEvent.mouseDown(iconButtons[0]);
		mockEvent.preventDefault = jest.fn();
		// @ts-expect-error - TS2345 - Argument of type 'HTMLElement | undefined' is not assignable to parameter of type 'Document | Element | Node | Window'.
		fireEvent(iconButtons[0], mockEvent);

		expect(mockEvent.preventDefault).toHaveBeenCalled();
	});

	describe('Analytics Events', () => {
		const clickIconButton = async (card: RenderResult, at: number) =>
			// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
			(await card.findAllByTestId(actionButtonTestId))[at].click();
		const clickDropdownItem = async (card: RenderResult, at: number) =>
			// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
			(await card.findAllByTestId(dropdownItemsTestId))[at].click();

		const matchingActionEventPayload = (actionSubjectId: string, label: string) =>
			expect.objectContaining({
				payload: {
					eventType: 'ui',
					action: 'clicked',
					actionSubject: 'button',
					actionSubjectId,
					attributes: { label },
				},
			});
		const matchingPrimaryAction = (label: string) =>
			matchingActionEventPayload('mediaCardPrimaryActionButton', label);
		const matchingSecondaryAction = (label: string) =>
			matchingActionEventPayload('mediaCardSecondaryActionButton', label);
		const matchingMenuItemAction = (label: string) =>
			matchingActionEventPayload('mediaCardDropDownMenuItem', label);

		it('should fire analytics event on every action clicked', async () => {
			const analyticsEventHandler: jest.Mock = jest.fn();
			const twoActions = [annotateAction, deleteAction];
			const { card: card1 } = setup(twoActions, undefined, analyticsEventHandler);
			await clickIconButton(card1, 0);
			await clickIconButton(card1, 1);

			expect(analyticsEventHandler).toHaveBeenCalledTimes(2);
			expect(analyticsEventHandler).toHaveBeenNthCalledWith(
				1,
				// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
				matchingPrimaryAction(twoActions[0].label),
				'media',
			);
			expect(analyticsEventHandler).toHaveBeenNthCalledWith(
				2,
				// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
				matchingSecondaryAction(twoActions[1].label),
				'media',
			);
		});

		it('should fire analytics event on every clicked menu item and dropdown menu', async () => {
			const matchingDropdownAnalyticsEvent = expect.objectContaining({
				payload: expect.objectContaining({
					eventType: 'ui',
					action: 'clicked',
					actionSubject: 'button',
					actionSubjectId: 'mediaCardDropDownMenu',
					attributes: {},
				}),
			});

			const analyticsEventHandler: jest.Mock = jest.fn();
			const fourActions = [annotateAction, openAction, deleteAction, closeAction];
			const { card: card2 } = setup(fourActions, undefined, analyticsEventHandler);
			// There is a click in dropdown from setup
			await clickDropdownItem(card2, 0); // dropdown[0] = fourActions[1]
			openDropdownMenuIfExists(card2);
			await clickDropdownItem(card2, 1); // dropdown[1] = fourActions[2]
			openDropdownMenuIfExists(card2);
			await clickDropdownItem(card2, 2); // dropdown[2] = fourActions[3]

			expect(analyticsEventHandler).toHaveBeenCalledTimes(6);
			expect(analyticsEventHandler).toHaveBeenNthCalledWith(
				1,
				matchingDropdownAnalyticsEvent,
				'media',
			);
			expect(analyticsEventHandler).toHaveBeenNthCalledWith(
				2,
				// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
				matchingMenuItemAction(fourActions[1].label),
				'media',
			);
			expect(analyticsEventHandler).toHaveBeenNthCalledWith(
				3,
				matchingDropdownAnalyticsEvent,
				'media',
			);
			expect(analyticsEventHandler).toHaveBeenNthCalledWith(
				4,
				// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
				matchingMenuItemAction(fourActions[2].label),
				'media',
			);
			expect(analyticsEventHandler).toHaveBeenNthCalledWith(
				5,
				matchingDropdownAnalyticsEvent,
				'media',
			);
			expect(analyticsEventHandler).toHaveBeenNthCalledWith(
				6,
				// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
				matchingMenuItemAction(fourActions[3].label),
				'media',
			);
		});
	});

	describe('card action button within a form', () => {
		const setupWithForm = () => {
			const onCardActionClick = jest.fn();
			const onFormSubmit = jest.fn((e: React.FormEvent) => e.preventDefault());

			render(
				<form onSubmit={onFormSubmit} data-testid="test-form">
					<CardActionButton onClick={onCardActionClick} label="Delete">
						Delete
					</CardActionButton>
					<button type="submit" data-testid="submit-button">
						Submit
					</button>
				</form>,
			);

			return { onCardActionClick, onFormSubmit };
		};

		it('should not trigger form submission when card action button is clicked', () => {
			const { onCardActionClick, onFormSubmit } = setupWithForm();

			fireEvent.click(screen.getByTestId('media-card-primary-action'));

			expect(onCardActionClick).toHaveBeenCalledTimes(1);
			expect(onFormSubmit).not.toHaveBeenCalled();
		});
	});
});
