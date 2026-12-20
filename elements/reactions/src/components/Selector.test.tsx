import React from 'react';

import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import type { EmojiId, EmojiProvider, OnEmojiEvent } from '@atlaskit/emoji/types';
import { getTestEmojiResource } from '@atlaskit/util-data-test/get-test-emoji-resource';

import {
	mockReactDomWarningGlobal,
	renderWithIntl,
	useFakeTimers,
} from '../__tests__/_testing-library';
import { TeamojiDefaultReactions } from '../shared/constants';
import { messages } from '../shared/i18n';
import { RENDER_SELECTOR_TESTID, Selector } from './Selector';
import { RENDER_SHOWMORE_TESTID } from './ShowMore';

const renderSelector = (
	onSelection: OnEmojiEvent = () => {},
	showMore = false,
	onMoreClick = () => {},
	hoverableReactionPickerSelector = false,
	pickerQuickReactionEmojiIds?: EmojiId[],
) => {
	return (
		<Selector
			emojiProvider={getTestEmojiResource() as Promise<EmojiProvider>}
			onSelection={onSelection}
			showMore={showMore}
			onMoreClick={onMoreClick}
			hoverableReactionPickerSelector={hoverableReactionPickerSelector}
			pickerQuickReactionEmojiIds={pickerQuickReactionEmojiIds}
		/>
	);
};

describe('@atlaskit/reactions/components/selector', () => {
	mockReactDomWarningGlobal();
	useFakeTimers();

	it('should have no accessibility violations', async () => {
		const { container } = renderWithIntl(renderSelector(() => {}, true));
		await expect(container).toBeAccessible();
	});

	it('renders the picker as a labelled group without list markup', async () => {
		const { container } = renderWithIntl(renderSelector(() => {}, true));

		// The container is exposed as a labelled group, not a list.
		const group = screen.getByRole('group', {
			name: messages.popperWrapperLabel.defaultMessage,
		});
		expect(group).toBeInTheDocument();

		// No <ul>/<li> list markup remains around the emoji buttons or the "More emojis" button.
		expect(container.querySelector('ul')).not.toBeInTheDocument();
		expect(container.querySelector('li')).not.toBeInTheDocument();
	});

	it('should render teamoji default reactions', async () => {
		renderWithIntl(renderSelector());

		const emojiWrappers = screen.getAllByTestId(RENDER_SELECTOR_TESTID);
		expect(emojiWrappers.length).toEqual(TeamojiDefaultReactions.length);

		TeamojiDefaultReactions.forEach(({ shortName }) => {
			const elem = screen.getByLabelText(shortName, { selector: 'button', exact: false });
			expect(elem).toBeInTheDocument();
		});
	});

	it('should call "onSelection" on selection', async () => {
		const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
		const onSelection = jest.fn();
		renderWithIntl(renderSelector(onSelection));

		const firstButton = await screen.findByLabelText(
			messages.reactWithEmoji.defaultMessage.replace(
				'{emoji}',
				// @ts-expect-error - TS2532 - Object is possibly undefined.
				TeamojiDefaultReactions[0].shortName,
			),
		);

		expect(firstButton).toBeInTheDocument();
		await user.click(firstButton);

		jest.advanceTimersByTime(500); // Skip the animation

		expect(onSelection).toHaveBeenCalled();
	});

	it('should call "onMoreClick" when more button is clicked', async () => {
		const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
		const onSelection = jest.fn();
		const onMoreClick = jest.fn();

		renderWithIntl(renderSelector(onSelection, true, onMoreClick));
		const button = await screen.findByTestId(RENDER_SHOWMORE_TESTID);
		expect(button).toBeInTheDocument();
		await user.click(button);

		expect(onMoreClick.mock.calls).toHaveLength(1);
	});

	it('should render hoverable selector with add reaction trigger contained when hoverableReactionPickerSelector is true', async () => {
		renderWithIntl(renderSelector(jest.fn(), false, jest.fn(), true));
		const triggerPickerButton = await screen.findByLabelText('Add a reaction');
		expect(triggerPickerButton).toBeInTheDocument();
	});

	it('renders the hoverable emoji buttons in an unordered list', () => {
		renderWithIntl(renderSelector(jest.fn(), false, jest.fn(), true));
		const list = screen.getByRole('list');

		expect(list).toBeInTheDocument();
		expect(list?.children).toHaveLength(TeamojiDefaultReactions.length);
		expect(Array.from(list?.children ?? []).every((item) => item.tagName === 'LI')).toBe(true);
	});

	it('uses the supplied quick reactions in the supplied order and preserves their identity on selection', async () => {
		const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
		const onSelection = jest.fn();
		const emojis = [TeamojiDefaultReactions[1], TeamojiDefaultReactions[0]];
		// @ts-expect-error - TS2345 - Argument type is not assignable.
		renderWithIntl(renderSelector(onSelection, false, jest.fn(), false, emojis));

		const buttons = screen.getAllByRole('button');
		expect(buttons).toHaveLength(2);
		// @ts-expect-error - TS2532 - Object is possibly undefined.
		expect(buttons[0]).toHaveAccessibleName(`React with ${emojis[0].shortName} emoji`);
		// @ts-expect-error - TS2532 - Object is possibly undefined.
		expect(buttons[1]).toHaveAccessibleName(`React with ${emojis[1].shortName} emoji`);

		// @ts-expect-error - TS2345 - Argument type is not assignable.
		await user.click(buttons[0]);

		expect(onSelection).toHaveBeenCalledWith(emojis[0], undefined, expect.anything());
	});

	it('respects an explicitly empty quick-reaction list but still offers more emojis', () => {
		renderWithIntl(renderSelector(jest.fn(), true, jest.fn(), false, []));

		expect(screen.getAllByRole('button')).toEqual([
			screen.getByRole('button', { name: 'More emojis' }),
		]);
	});
});
