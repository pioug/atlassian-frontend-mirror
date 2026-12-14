import React from 'react';

import { screen } from '@testing-library/react';

import { mockExpDisabled } from '@atlassian/experiment-test-utils/mock-exp-disabled';
import { mockExpEnabled } from '@atlassian/experiment-test-utils/mock-exp-enabled';

import { EmojiPreviewComponent } from '../../../../components/common/EmojiPreviewComponent';
import { imageEmoji } from '../../_test-data';
import { renderWithIntl } from '../../_testing-library';

const emoji = { ...imageEmoji, name: 'Preview emoji' };

describe.each([
	['control', mockExpDisabled],
	['treatment', mockExpEnabled],
] as const)('EmojiPreviewComponent in the %s', (_variant, setExperiment) => {
	beforeEach(() => {
		setExperiment('platform_editor_mentions_email_search');
	});

	it('displays the name and short name alongside the emoji image', async () => {
		const { container } = renderWithIntl(<EmojiPreviewComponent emoji={emoji} />);

		expect(screen.getByText(emoji.name)).toBeVisible();
		expect(screen.getByText(emoji.shortName)).toBeVisible();
		expect(screen.getByAltText(emoji.name)).toHaveAttribute('src', emoji.representation.imagePath);
		await expect(container).toBeAccessible();
	});

	it('updates the visible name and image label when the emoji changes', () => {
		const { rerender } = renderWithIntl(<EmojiPreviewComponent emoji={emoji} />);
		expect(screen.getByText(emoji.name)).toBeVisible();

		rerender(<EmojiPreviewComponent emoji={{ ...emoji, name: 'Renamed emoji' }} />);

		expect(screen.queryByText(emoji.name)).not.toBeInTheDocument();
		expect(screen.getByText('Renamed emoji')).toBeVisible();
		expect(screen.getByAltText('Renamed emoji')).toBeInTheDocument();
		expect(screen.getByText(emoji.shortName)).toBeVisible();
	});

	it('uses one visible short name when the emoji has no display name', async () => {
		const { container } = renderWithIntl(
			<EmojiPreviewComponent emoji={{ ...emoji, name: undefined }} />,
		);

		expect(screen.getByText(emoji.shortName)).toBeVisible();
		expect(screen.getByAltText(emoji.shortName)).toHaveAttribute(
			'src',
			emoji.representation.imagePath,
		);
		await expect(container).toBeAccessible();
	});
});
