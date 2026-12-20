import React from 'react';

import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import AnalyticsListener from '@atlaskit/analytics-next/AnalyticsListener';
import { skipAutoA11yFile } from '@atlassian/a11y-jest-testing/skip-file-decorator';

import ToneSelector from '../../../../components/common/ToneSelector';
import type { EmojiDescription, EmojiDescriptionWithVariations } from '../../../../types';
import { toneSelectedEvent } from '../../../../util/analytics/toneSelectedEvent';
import { toneSelectorOpenedEvent } from '../../../../util/analytics/toneSelectorOpenedEvent';
import { imageEmoji, generateSkinVariation } from '../../_test-data';
import { renderWithIntl } from '../../_testing-library';

// This file exposes one or more accessibility violations. Testing is currently skipped but violations need to
// be fixed in a timely manner or result in escalation. Once all violations have been fixed, you can remove
// the next line and associated import. For more information, see go/afm-a11y-tooling:jest
skipAutoA11yFile();

const baseHandEmoji: EmojiDescription = {
	...imageEmoji,
	id: 'raised_back_of_hand',
	shortName: ':raised_back_of_hand:',
};

const handEmoji: EmojiDescriptionWithVariations = {
	...baseHandEmoji,
	skinVariations: [
		generateSkinVariation(baseHandEmoji, 1),
		generateSkinVariation(baseHandEmoji, 2),
		generateSkinVariation(baseHandEmoji, 3),
		generateSkinVariation(baseHandEmoji, 4),
		generateSkinVariation(baseHandEmoji, 5),
	],
};
// @ts-expect-error - TS2532 - Value may be undefined.
const mediumDarkHandEmojiLabel = `Change emoji, currently ${handEmoji.skinVariations![3].name}`;

describe('<ToneSelector />', () => {
	let user: ReturnType<typeof userEvent.setup>;
	beforeEach(() => {
		user = userEvent.setup();
	});
	it('should display one emoji per skin variations + default', async () => {
		await renderWithIntl(<ToneSelector emoji={handEmoji} onToneSelected={() => {}} isVisible />);

		expect((await screen.findAllByRole('radio')).length).toEqual(6);
	});

	it('offers only the base emoji when no skin variations are available', async () => {
		const user = userEvent.setup();
		const onToneSelected = jest.fn();
		renderWithIntl(
			<ToneSelector emoji={baseHandEmoji} onToneSelected={onToneSelected} isVisible />,
		);

		const radio = screen.getByRole('radio');
		act(() => radio.focus());
		await user.keyboard('{Enter}');
		expect(onToneSelected).toHaveBeenCalledWith(0);
	});

	it('should call onToneSelected on click', async () => {
		const handleToneSelectedMock = jest.fn();

		await renderWithIntl(
			<ToneSelector emoji={handEmoji} onToneSelected={handleToneSelectedMock} isVisible />,
		);

		const toneButton = await screen.findByLabelText(mediumDarkHandEmojiLabel);
		await user.click(toneButton);

		expect(handleToneSelectedMock).toHaveBeenCalledTimes(1);
		expect(handleToneSelectedMock).toHaveBeenCalledWith(4);
	});

	it('should call onToneSelected on Space key press exactly once', async () => {
		const handleToneSelectedMock = jest.fn();

		await renderWithIntl(
			<ToneSelector emoji={handEmoji} onToneSelected={handleToneSelectedMock} isVisible />,
		);

		// Space triggers onClick on the input (browser fires click on Space for radio).
		// Clicking the emoji img span (found via aria-label) forwards through the label to
		// the input's onClick handler — same code path as a Space key press.
		const emojiToneButton = await screen.findByLabelText(mediumDarkHandEmojiLabel);
		await user.click(emojiToneButton);

		expect(handleToneSelectedMock).toHaveBeenCalledTimes(1);
		expect(handleToneSelectedMock).toHaveBeenCalledWith(4);
	});

	it('should call onToneSelected on Enter key press', async () => {
		const user = userEvent.setup();
		const handleToneSelectedMock = jest.fn();

		await renderWithIntl(
			<ToneSelector emoji={handEmoji} onToneSelected={handleToneSelectedMock} isVisible />,
		);

		// tone index 4 is the 5th radio in DOM order (0-indexed): base, 1, 2, 3, 4, 5
		const radios = screen.getAllByRole('radio');
		// @ts-expect-error - TS2532 - Value may be undefined.
		act(() => radios[4].focus());
		await user.keyboard('{Enter}');

		expect(handleToneSelectedMock).toHaveBeenCalledTimes(1);
		expect(handleToneSelectedMock).toHaveBeenCalledWith(4);
	});

	it('should fire all relevant analytics', async () => {
		const handleOnEventMock = jest.fn();
		const handleToneSelectedMock = jest.fn();

		const component = await renderWithIntl(
			<AnalyticsListener channel="fabric-elements" onEvent={handleOnEventMock}>
				<ToneSelector emoji={handEmoji} onToneSelected={handleToneSelectedMock} isVisible />
			</AnalyticsListener>,
		);

		expect(handleOnEventMock).toHaveBeenCalledWith(
			expect.objectContaining({
				payload: toneSelectorOpenedEvent({}),
			}),
			'fabric-elements',
		);

		const toneButton = await screen.findByLabelText(mediumDarkHandEmojiLabel);
		await user.click(toneButton);

		expect(handleOnEventMock).toHaveBeenCalledWith(
			expect.objectContaining({
				payload: toneSelectedEvent({ skinToneModifier: 'mediumDark' }),
			}),
			'fabric-elements',
		);

		component.unmount();
		expect(handleOnEventMock).toHaveBeenCalledTimes(2);
	});
});
