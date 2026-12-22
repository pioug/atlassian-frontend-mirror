import React from 'react';

import { act, screen, waitFor, within } from '@testing-library/react';
import { fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import FeatureGates from '@atlaskit/feature-gate-js-client/feature-gates';
import { skipAutoA11yFile } from '@atlassian/a11y-jest-testing/skip-file-decorator';
import { mockExpDisabled } from '@atlassian/experiment-test-utils/mock-exp-disabled';
import { mockExpEnabled } from '@atlassian/experiment-test-utils/mock-exp-enabled';

import { createEmojiWithRovoTestId } from '../../../../components/common/CreateEmojiWithRovo';
import EmojiActions from '../../../../components/common/EmojiActions';
import { cancelEmojiUploadPickerTestId } from '../../../../components/common/EmojiUploadPicker';
import { tonePreviewTestId } from '../../../../components/common/TonePreviewButton';
import { toneSelectorTestId } from '../../../../components/common/ToneSelector';
import type { EmojiDescriptionWithVariations } from '../../../../types';
import { generateSkinVariation, imageEmoji } from '../../_test-data';
import { renderWithIntl } from '../../_testing-library';

const baseToneEmoji = {
	...imageEmoji,
	id: 'raised_back_of_hand',
	shortName: ':raised_back_of_hand:',
	name: 'raised hand',
};

const toneEmoji: EmojiDescriptionWithVariations = {
	...baseToneEmoji,
	skinVariations: [
		generateSkinVariation(baseToneEmoji, 1),
		generateSkinVariation(baseToneEmoji, 2),
		generateSkinVariation(baseToneEmoji, 3),
		generateSkinVariation(baseToneEmoji, 4),
		generateSkinVariation(baseToneEmoji, 5),
	],
};

const changeEmojiLabel = (emoji: EmojiDescriptionWithVariations) =>
	`Change emoji, currently ${emoji.name ?? emoji.shortName}`;

const props = {
	onUploadCancelled: jest.fn(),
	onUploadEmoji: jest.fn(),
	onCloseDelete: jest.fn(),
	onDeleteEmoji: jest.fn(),
	uploading: false,
	uploadEnabled: false,
	onOpenUpload: () => {},
	onChange: () => {},
	onToneSelected: jest.fn(),
};

let checkGateSpy: jest.SpiedFunction<typeof FeatureGates.checkGate>;

// This file exposes one or more accessibility violations. Testing is currently skipped but violations need to
// be fixed in a timely manner or result in escalation. Once all violations have been fixed, you can remove
// the next line and associated import. For more information, see go/afm-a11y-tooling:jest
skipAutoA11yFile();

describe('<EmojiActions />', () => {
	beforeEach(() => {
		jest.spyOn(FeatureGates, 'initializeCompleted').mockReturnValue(true);
		checkGateSpy = jest.spyOn(FeatureGates, 'checkGate').mockReturnValue(false);
	});

	afterEach(() => {
		jest.clearAllMocks();
		checkGateSpy.mockRestore();
		jest.restoreAllMocks();
	});

	describe('tone', () => {
		it('omits the skin-tone trigger when the provider has no tone emoji', () => {
			renderWithIntl(<EmojiActions {...props} />);

			expect(screen.queryByRole('button', { name: /choose your skin tone/i })).toBeNull();
			expect(screen.getByRole('searchbox')).toBeVisible();
		});
		it('should display tone selector after clicking on the tone button', async () => {
			await renderWithIntl(<EmojiActions {...props} toneEmoji={toneEmoji} />);

			// Open Skin Tone UI
			const toneSelectorButton = await screen.findByLabelText('Choose your skin tone', {
				exact: false,
			});
			await userEvent.click(toneSelectorButton);
			expect(await screen.findByTestId(toneSelectorTestId)).toBeInTheDocument();
		});

		it('should display tone selector after pressing enter on the tone button', async () => {
			await renderWithIntl(<EmojiActions {...props} toneEmoji={toneEmoji} />);

			// Open Skin Tone UI
			const toneSelectorButton = await screen.findByLabelText('Choose your skin tone', {
				exact: false,
			});
			toneSelectorButton.focus();
			await userEvent.keyboard('{enter}');
			expect(await screen.findByTestId(toneSelectorTestId)).toBeInTheDocument();
		});

		it('should focus on the tone being selected or default tone', async () => {
			const user = userEvent.setup();
			await renderWithIntl(<EmojiActions {...props} toneEmoji={toneEmoji} />);

			// Open Skin Tone UI
			const toneSelectorButton = await screen.findByLabelText('Choose your skin tone', {
				exact: false,
			});
			toneSelectorButton.focus();
			await userEvent.keyboard('{enter}');

			const toneSelector = await screen.findByTestId(toneSelectorTestId);
			expect(toneSelector).toBeVisible();

			const toneSelectorToneOption1 = within(toneSelector)
				.getByLabelText(changeEmojiLabel(toneEmoji))
				.closest('label');

			// No tone selected, focus on default tone radio input
			expect(within(toneSelectorToneOption1!).getByRole('radio')).toHaveFocus();

			const toneSelectorToneOption2 = within(toneSelector).getByLabelText(
				// @ts-expect-error - TS2345 - Value may be undefined.
				changeEmojiLabel(toneEmoji.skinVariations![1]),
			);
			await user.click(toneSelectorToneOption2);

			// Automatically close tone ui
			expect(
				await screen.findByLabelText('Choose your skin tone', { exact: false }),
			).toHaveAttribute('aria-expanded', 'false');

			// tone 2 is selected
			expect(props.onToneSelected).toHaveBeenCalledWith(2);
		});

		it('button should show current selected tone if provided', async () => {
			await renderWithIntl(<EmojiActions {...props} toneEmoji={toneEmoji} selectedTone={3} />);

			const tonePreviewButton = await screen.getByTestId(tonePreviewTestId);

			expect(
				await within(tonePreviewButton).findByLabelText(
					// @ts-expect-error - TS2345 - Value may be undefined.
					changeEmojiLabel(toneEmoji.skinVariations![2]),
				),
			).toBeInTheDocument();
		});

		it('button should show default tone if selected tone is not specified', async () => {
			await renderWithIntl(<EmojiActions {...props} toneEmoji={toneEmoji} />);

			const tonePreviewButton = await screen.getByTestId(tonePreviewTestId);

			expect(
				await within(tonePreviewButton).findByLabelText(changeEmojiLabel(toneEmoji)),
			).toBeInTheDocument();
		});

		it('should be able to select a different tone', async () => {
			const user = userEvent.setup();
			await renderWithIntl(<EmojiActions {...props} toneEmoji={toneEmoji} />);

			// Open Skin Tone UI
			const toneSelectorButton = await screen.findByLabelText('Choose your skin tone', {
				exact: false,
			});
			await userEvent.click(toneSelectorButton);
			expect(await screen.findByTestId(toneSelectorTestId)).toBeInTheDocument();

			// Click a Different Tone
			const toneSelectorToneOption = await screen.findByLabelText(
				// @ts-expect-error - TS2345 - Value may be undefined.
				changeEmojiLabel(toneEmoji.skinVariations![1]),
			);
			await user.click(toneSelectorToneOption);

			// Automatically close tone ui
			expect(
				await screen.findByLabelText('Choose your skin tone', { exact: false }),
			).toHaveAttribute('aria-expanded', 'false');

			// Validate the correct tone id was selected
			expect(props.onToneSelected).toHaveBeenCalled();
			expect(props.onToneSelected).toHaveBeenCalledWith(2);
		});

		it('should be able to select the same tone', async () => {
			const user = userEvent.setup();
			await renderWithIntl(<EmojiActions {...props} toneEmoji={toneEmoji} />);

			for (var x = 0; x < 1; x++) {
				// Open Skin Tone UI
				const toneSelectorButton = await screen.findByLabelText('Choose your skin tone', {
					exact: false,
				});
				await userEvent.click(toneSelectorButton);
				expect(await screen.findByTestId(toneSelectorTestId)).toBeInTheDocument();

				const toneSelectorToneOption = await screen.findByLabelText(
					// @ts-expect-error - TS2345 - Value may be undefined.
					changeEmojiLabel(toneEmoji.skinVariations![1]),
				);
				await user.click(toneSelectorToneOption);

				// Automatically close tone ui
				expect(
					await screen.findByLabelText('Choose your skin tone', { exact: false }),
				).toHaveAttribute('aria-expanded', 'false');

				expect(props.onToneSelected).toHaveBeenCalledWith(2);
			}
			expect(props.onToneSelected).toHaveBeenCalledTimes(1);
		});

		it('should focus on tone preview button after selector is closed', async () => {
			const user = userEvent.setup();
			await renderWithIntl(<EmojiActions {...props} toneEmoji={toneEmoji} />);

			// Open Skin Tone UI
			const toneSelectorButton = await screen.findByLabelText('Choose your skin tone', {
				exact: false,
			});
			await userEvent.click(toneSelectorButton);
			expect(await screen.findByTestId(toneSelectorTestId)).toBeInTheDocument();

			const toneSelectorToneOption = await screen.findByLabelText(
				// @ts-expect-error - TS2345 - Value may be undefined.
				changeEmojiLabel(toneEmoji.skinVariations![1]),
			);

			await user.click(toneSelectorToneOption);

			// Automatically close tone ui
			const closedButton = await screen.findByLabelText('Choose your skin tone', { exact: false });
			expect(closedButton).toHaveAttribute('aria-expanded', 'false');

			waitFor(() => {
				expect(closedButton).toHaveFocus();
			});
		});

		it('should stop selecting tone on mouse leave', async () => {
			const user = userEvent.setup();
			await renderWithIntl(<EmojiActions {...props} toneEmoji={toneEmoji} />);

			// Open tone
			const toneSelectorButton = await screen.findByLabelText('Choose your skin tone', {
				exact: false,
			});
			await userEvent.click(toneSelectorButton);
			const toneSelector = await screen.findByTestId(toneSelectorTestId);
			expect(toneSelector).toBeInTheDocument();

			// Move the mouse out of the ui
			await user.hover(toneSelector);
			await user.unhover(toneSelector);

			// Validate the tone ui is closed
			expect(screen.queryByTestId(toneSelectorTestId)).not.toBeVisible();
		});
	});

	describe('blur dismissal with refreshed picker', () => {
		it.each(['click', 'Enter'])(
			'keeps the choices open after %s activation',
			async (activation) => {
				const onToneSelectorCancelled = jest.fn();
				renderWithIntl(
					<EmojiActions
						{...props}
						toneEmoji={toneEmoji}
						selectedTone={0}
						onToneSelectorCancelled={onToneSelectorCancelled}
					/>,
				);
				const trigger = screen.getByTestId(tonePreviewTestId);
				if (activation === 'click') {
					await userEvent.click(trigger);
				} else {
					trigger.focus();
					await userEvent.keyboard('{Enter}');
				}

				expect(screen.getByTestId(toneSelectorTestId)).toBeVisible();
				expect(screen.getByRole('radio', { checked: true })).toHaveFocus();
				expect(screen.getByRole('searchbox', { hidden: true })).not.toBeVisible();
				expect(trigger).toHaveAttribute('aria-expanded', 'true');
				expect(onToneSelectorCancelled).not.toHaveBeenCalled();
			},
		);

		it('selects a tone by clicking its visible emoji without cancelling', async () => {
			const onToneSelectorCancelled = jest.fn();
			renderWithIntl(
				<EmojiActions
					{...props}
					toneEmoji={toneEmoji}
					selectedTone={0}
					onToneSelectorCancelled={onToneSelectorCancelled}
				/>,
			);
			const trigger = screen.getByTestId(tonePreviewTestId);
			await userEvent.click(trigger);
			// @ts-expect-error - TS2345 - Value may be undefined.
			await userEvent.click(screen.getByLabelText(changeEmojiLabel(toneEmoji.skinVariations![0])));

			expect(props.onToneSelected).toHaveBeenCalledWith(1);
			expect(props.onToneSelected).toHaveBeenCalledTimes(1);
			expect(screen.getByTestId(toneSelectorTestId)).not.toBeVisible();
			expect(trigger).toHaveFocus();
			expect(onToneSelectorCancelled).not.toHaveBeenCalled();
		});

		it.each(['outside', 'document'])('dismisses when focus leaves for %s', async (destination) => {
			const onToneSelectorCancelled = jest.fn();
			renderWithIntl(
				<>
					<EmojiActions
						{...props}
						toneEmoji={toneEmoji}
						selectedTone={0}
						onToneSelectorCancelled={onToneSelectorCancelled}
					/>
					<button type="button">Outside</button>
				</>,
			);
			await userEvent.click(screen.getByTestId(tonePreviewTestId));

			if (destination === 'outside') {
				act(() => screen.getByRole('button', { name: 'Outside' }).focus());
				expect(screen.getByRole('button', { name: 'Outside' })).toHaveFocus();
			} else {
				// This case simulates focus leaving the document with no related target.
				fireEvent.blur(screen.getByRole('radio', { checked: true }), { relatedTarget: null });
			}

			expect(screen.getByTestId(toneSelectorTestId)).not.toBeVisible();
			expect(onToneSelectorCancelled).toHaveBeenCalledTimes(1);
		});
	});

	it('should close selector when tab is pressed', async () => {
		renderWithIntl(<EmojiActions {...props} toneEmoji={toneEmoji} />);

		// Open Skin Tone UI
		const toneSelectorButton = await screen.findByLabelText('Choose your skin tone', {
			exact: false,
		});
		toneSelectorButton.focus();
		await userEvent.keyboard('{enter}');
		expect(await screen.findByTestId(toneSelectorTestId)).toBeInTheDocument();

		await userEvent.tab();
		waitFor(() => {
			expect(screen.queryByTestId(toneSelectorTestId)).toBeNull();
		});
	});

	describe('Add custom emoji', () => {
		describe('Upload supported', () => {
			it('should not bubble the upload cancel click to parent containers', async () => {
				const onUploadCancelled = jest.fn();
				const onParentClick = jest.fn();

				await renderWithIntl(
					<div onClick={onParentClick}>
						<EmojiActions
							{...props}
							toneEmoji={toneEmoji}
							uploadEnabled
							uploading
							onUploadCancelled={onUploadCancelled}
						/>
					</div>,
				);

				await userEvent.click(screen.getByTestId(cancelEmojiUploadPickerTestId));

				expect(onUploadCancelled).toHaveBeenCalledTimes(1);
				expect(onParentClick).not.toHaveBeenCalled();
			});
		});
	});

	describe('EmojiPickerListSearch', () => {
		it('should render EmojiPickerListSearch by default', async () => {
			await renderWithIntl(<EmojiActions {...props} toneEmoji={toneEmoji} />);

			expect(await screen.findByLabelText('Emoji name')).toBeInTheDocument();
		});

		it('should hide EmojiPickerListSearch when ToneSelector is open', async () => {
			await renderWithIntl(<EmojiActions {...props} toneEmoji={toneEmoji} />);

			// Open tone
			const toneSelectorButton = await screen.findByLabelText('Choose your skin tone', {
				exact: false,
			});
			await userEvent.click(toneSelectorButton);
			expect(await screen.findByTestId(toneSelectorTestId)).toBeInTheDocument();

			// Validate search bar does not exist
			expect(screen.getByLabelText('Emoji name')).not.toBeVisible();
		});

		it('should stop selecting tone and show EmojiPickerListSearch on mouse leave', async () => {
			const user = userEvent.setup();
			await renderWithIntl(<EmojiActions {...props} toneEmoji={toneEmoji} />);

			// Open tone
			const toneSelectorButton = await screen.findByLabelText('Choose your skin tone', {
				exact: false,
			});
			await userEvent.click(toneSelectorButton);
			const toneSelector = await screen.findByTestId(toneSelectorTestId);
			expect(toneSelector).toBeInTheDocument();

			// Move the mouse out of the ui
			await user.hover(toneSelector);
			await user.unhover(toneSelector);

			// Validate the tone ui is closed
			expect(await screen.queryByTestId(toneSelectorTestId)).not.toBeVisible();

			// Validate search bar does exist
			expect(await screen.findByLabelText('Emoji name')).toBeInTheDocument();
		});
	});

	describe('Create emoji with Rovo (AI) gating', () => {
		const uploadProps = { ...props, uploading: true };

		it('renders the Rovo section when the experiment is on and a contentId is provided', async () => {
			mockExpEnabled('confluence_ai_generated_emojis');
			await renderWithIntl(<EmojiActions {...uploadProps} contentId="content-123" />);

			expect(await screen.findByTestId(createEmojiWithRovoTestId)).toBeInTheDocument();
		});

		it('does not render the Rovo section when the experiment is off', async () => {
			mockExpDisabled('confluence_ai_generated_emojis');
			await renderWithIntl(<EmojiActions {...uploadProps} contentId="content-123" />);

			// Wait for the upload panel to appear before asserting absence.
			await screen.findByTestId(cancelEmojiUploadPickerTestId);
			expect(screen.queryByTestId(createEmojiWithRovoTestId)).not.toBeInTheDocument();
		});

		it('does not render the Rovo section when contentId is missing (even if experiment on)', async () => {
			mockExpEnabled('confluence_ai_generated_emojis');
			await renderWithIntl(<EmojiActions {...uploadProps} />);

			await screen.findByTestId(cancelEmojiUploadPickerTestId);
			expect(screen.queryByTestId(createEmojiWithRovoTestId)).not.toBeInTheDocument();
		});
	});
});
