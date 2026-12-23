import React from 'react';

import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { toEmojiId } from '@atlaskit/emoji';
import type { EmojiProvider, OnEmojiEvent } from '@atlaskit/emoji/types';
import { getTestEmojiRepository } from '@atlaskit/util-data-test/get-test-emoji-repository';
import { getTestEmojiResource } from '@atlaskit/util-data-test/get-test-emoji-resource';

import { required } from '../__tests__/_required';
import { mockReactDomWarningGlobal, renderWithIntl } from '../__tests__/_testing-library';
import { EmojiButton, RENDER_BUTTON_TESTID } from './EmojiButton';

const emojiRepository = getTestEmojiRepository();

const shortName = ':smiley:';

const smiley = required(emojiRepository.findByShortName(shortName), `the ${shortName} test emoji`);
const emojiId = toEmojiId(smiley);

const renderButton = async (
	onClick: OnEmojiEvent = () => {},
	hoverableReactionPickerSelectorEmoji = false,
) => {
	return renderWithIntl(
		<EmojiButton
			onClick={onClick}
			emojiId={emojiId}
			emojiProvider={getTestEmojiResource() as Promise<EmojiProvider>}
			hoverableReactionPickerSelectorEmoji={hoverableReactionPickerSelectorEmoji}
		/>,
	);
};

describe('@atlaskit/reactions/components/EmojiButton', () => {
	mockReactDomWarningGlobal();

	it('should render a button', async () => {
		const renderer = await renderButton();
		const elem = renderer.getByTestId(RENDER_BUTTON_TESTID);
		expect(elem).toBeInTheDocument();
	});

	it('should render an emoji', async () => {
		const renderer = await renderButton();
		const emoji = renderer.getByTestId(`emoji-placeholder-${shortName}`);
		expect(emoji).toBeInTheDocument();
	});

	it('should call "onClick" when clicked', async () => {
		const user = userEvent.setup();
		const onClick = jest.fn();
		const renderer = await renderButton(onClick);
		await user.click(renderer.getByTestId(RENDER_BUTTON_TESTID));
		expect(onClick).toHaveBeenCalled();
		expect(onClick).toHaveBeenCalledTimes(1);
	});

	it('exposes the emoji in the accessible name of the compact variant', async () => {
		await renderButton(jest.fn(), true);

		expect(screen.getByRole('button', { name: 'React with :smiley: emoji' })).toBeInTheDocument();
	});

	it.each(['Control', 'Meta', 'Shift', 'Alt'])(
		'ignores clicks while %s is pressed',
		async (key) => {
			const user = userEvent.setup();
			const onClick = jest.fn();
			await renderButton(onClick);

			await user.keyboard(`{${key}>}`);
			await user.click(screen.getByRole('button'));
			await user.keyboard(`{/${key}}`);

			expect(onClick).not.toHaveBeenCalled();
		},
	);
});
