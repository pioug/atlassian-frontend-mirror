import React from 'react';

import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import EmojiErrorMessage, {
	emojiErrorIconTestId,
	emojiErrorMessageTestId,
} from '../../../../components/common/EmojiErrorMessage';
import { messages } from '../../../../components/i18n';
import { renderWithIntl } from '../../_testing-library';

describe('<EmojiErrorMessage />', () => {
	describe('without tooltip', () => {
		it('should use the internationalised error label for the icon when gate is enabled', () => {
			passGate('platform_ally_emoji_fixes_various');
			renderWithIntl(<EmojiErrorMessage errorStyle="chooseFile" message="Something went wrong" />);

			const errorMessage = screen.getByTestId(emojiErrorMessageTestId);
			expect(
				within(errorMessage).getByRole('img', { name: messages.error.defaultMessage }),
			).toBeInTheDocument();
		});

		it('should use the default error label for the icon when gate is disabled', () => {
			failGate('platform_ally_emoji_fixes_various');
			renderWithIntl(<EmojiErrorMessage errorStyle="chooseFile" message="Something went wrong" />);

			const errorMessage = screen.getByTestId(emojiErrorMessageTestId);
			expect(within(errorMessage).getByRole('img', { name: 'error' })).toBeInTheDocument();
		});
	});
});

describe('EmojiErrorMessage content', () => {
	it('shows the error message inline when the tooltip is disabled', async () => {
		const { container } = renderWithIntl(
			<EmojiErrorMessage errorStyle="chooseFile" message="Image is too large" />,
		);

		const message = screen.getByTestId(emojiErrorMessageTestId);
		expect(within(message).getByText('Image is too large')).toBeInTheDocument();
		await expect(container).toBeAccessible();
	});

	it('shows the message on hovering over the error icon when tooltips are enabled', async () => {
		const user = userEvent.setup();
		renderWithIntl(<EmojiErrorMessage errorStyle="delete" message="Try again" tooltip />);

		expect(screen.queryByRole('tooltip')).toBeNull();
		await expect(document.body).toBeAccessible();
		await user.hover(screen.getByTestId(emojiErrorIconTestId));
		expect(await screen.findByRole('tooltip')).toHaveTextContent('Try again');
		await expect(document.body).toBeAccessible();
	});
});
