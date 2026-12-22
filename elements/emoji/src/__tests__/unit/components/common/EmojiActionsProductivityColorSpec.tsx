import React from 'react';

import { act, screen, waitFor, within } from '@testing-library/react';
import { fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import FeatureGates from '@atlaskit/feature-gate-js-client/feature-gates';
import { skipAutoA11yFile } from '@atlassian/a11y-jest-testing/skip-file-decorator';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import EmojiActions, { emojiActionsTestId } from '../../../../components/common/EmojiActions';
import { productivityColorSelectorTestId } from '../../../../components/common/ProductivityColorSelector';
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
		describe('productivity colour selection', () => {
			it('uses the available preview when the selected colour has none', async () => {
				const redPreview = {
					...baseToneEmoji,
					id: 'red-preview',
					shortName: ':red-preview:',
					name: 'Red preview',
				};
				const onProductivityColorSelected = jest.fn();
				renderWithIntl(
					<EmojiActions
						{...props}
						activeCategoryId="ATLASSIAN"
						activeAtlassianSubcategory="Productivity"
						selectedProductivityColor="blue"
						productivityColorPreviewEmojis={{ red: redPreview }}
						onProductivityColorSelected={onProductivityColorSelected}
					/>,
				);

				const trigger = screen.getByRole('button', { name: 'Productivity emoji color selector' });
				expect(within(trigger).getByTestId('image-emoji-:red-preview:')).toBeInTheDocument();

				await userEvent.click(trigger);
				const red = screen.getByRole('radio', { name: 'Red productivity emoji colour' });
				expect(red).not.toBeChecked();
				await userEvent.click(red);
				expect(onProductivityColorSelected).toHaveBeenCalledWith('red');
			});

			it('should update productivity colour before closing the selector for Productivity subcategory', async () => {
				const handleProductivityColorSelected = jest.fn();
				const zeroSquareRed = {
					...baseToneEmoji,
					id: '0_zero_square_red',
					shortName: ':0_zero_square_red:',
					name: 'Zero square red',
				};
				const zeroSquareBlue = {
					...baseToneEmoji,
					id: '0_zero_square_blue',
					shortName: ':0_zero_square_blue:',
					name: 'Zero square blue',
				};

				const EmojiActionsWithProductivityColor = () => {
					const [selectedColor, setSelectedColor] = React.useState<'blue' | 'red'>('blue');

					return (
						<EmojiActions
							{...props}
							toneEmoji={toneEmoji}
							activeCategoryId="ATLASSIAN"
							activeAtlassianSubcategory="Productivity"
							selectedProductivityColor={selectedColor}
							productivityColorPreviewEmojis={{
								red: zeroSquareRed,
								blue: zeroSquareBlue,
							}}
							onProductivityColorSelected={(color) => {
								handleProductivityColorSelected(color);
								setSelectedColor(color as 'blue' | 'red');
							}}
						/>
					);
				};

				await renderWithIntl(<EmojiActionsWithProductivityColor />);

				expect(screen.queryByTestId(productivityColorSelectorTestId)).toBeNull();
				expect(screen.queryByLabelText('Choose your skin tone', { exact: false })).toBeNull();
				const productivityColorButton = screen.getByRole('button', {
					name: 'Productivity emoji color selector',
				});
				expect(productivityColorButton).toHaveAttribute('aria-expanded', 'false');
				expect(
					within(productivityColorButton).getByTestId('image-emoji-:0_zero_square_blue:'),
				).toBeInTheDocument();

				await userEvent.click(productivityColorButton);

				const productivityColorSelector = screen.getByTestId(productivityColorSelectorTestId);
				expect(productivityColorSelector).toBeVisible();
				expect(productivityColorButton).toBeVisible();
				expect(productivityColorButton).toHaveAttribute('aria-expanded', 'true');

				const productivityColorPopupPosition = productivityColorSelector.parentElement
					?.parentElement as HTMLElement;
				const productivityColorPopupAnchor =
					productivityColorPopupPosition.parentElement as HTMLElement;
				expect(productivityColorPopupAnchor).toContainElement(productivityColorButton);
				expect(productivityColorPopupAnchor).toContainElement(productivityColorPopupPosition);
				expect(productivityColorPopupAnchor).toHaveCompiledCss('position', 'relative');
				expect(productivityColorPopupAnchor).toHaveCompiledCss('display', 'inline-flex');
				expect(productivityColorPopupPosition).toHaveCompiledCss('position', 'absolute');
				expect(productivityColorPopupPosition).toHaveCompiledCss('right', '0');

				await userEvent.click(screen.getByTestId('productivity-color-red--radio-input'));

				expect(handleProductivityColorSelected).toHaveBeenCalledWith('red');
				expect(handleProductivityColorSelected).toHaveBeenCalledTimes(1);
				expect(
					screen.getByRole('button', {
						name: 'Productivity emoji color selector',
					}),
				).toHaveAttribute('aria-expanded', 'false');
				expect(screen.queryByTestId(productivityColorSelectorTestId)).toBeNull();
				await waitFor(() => {
					expect(
						within(
							screen.getByRole('button', {
								name: 'Productivity emoji color selector',
							}),
						).getByTestId('image-emoji-:0_zero_square_red:'),
					).toBeInTheDocument();
				});
			});

			describe('keyboard colour selection focus', () => {
				const zeroSquareRed = {
					...baseToneEmoji,
					id: '0_zero_square_red',
					shortName: ':0_zero_square_red:',
					name: 'Zero square red',
				};
				const zeroSquareBlue = {
					...baseToneEmoji,
					id: '0_zero_square_blue',
					shortName: ':0_zero_square_blue:',
					name: 'Zero square blue',
				};

				const EmojiActionsWithProductivityColor = () => {
					const [selectedColor, setSelectedColor] = React.useState<'blue' | 'red'>('blue');
					return (
						<EmojiActions
							{...props}
							toneEmoji={toneEmoji}
							activeCategoryId="ATLASSIAN"
							activeAtlassianSubcategory="Productivity"
							selectedProductivityColor={selectedColor}
							productivityColorPreviewEmojis={{
								red: zeroSquareRed,
								blue: zeroSquareBlue,
							}}
							onProductivityColorSelected={(color) => setSelectedColor(color as 'blue' | 'red')}
						/>
					);
				};

				const selectColorWithKeyboard = async () => {
					await renderWithIntl(<EmojiActionsWithProductivityColor />);
					const productivityColorButton = screen.getByRole('button', {
						name: 'Productivity emoji color selector',
					});
					act(() => productivityColorButton.focus());
					await userEvent.keyboard('{Enter}');
					await waitFor(() =>
						expect(screen.getByTestId('productivity-color-blue--radio-input')).toHaveFocus(),
					);
					await userEvent.keyboard('{ArrowRight}');
					await userEvent.keyboard('{Enter}');
					await waitFor(() =>
						expect(screen.queryByTestId(productivityColorSelectorTestId)).toBeNull(),
					);
					return screen.getByRole('button', { name: 'Productivity emoji color selector' });
				};

				it('should return focus to the productivity colour button after selecting a colour with keyboard when gate is enabled', async () => {
					passGate('platform_ally_emoji_fixes_various');
					const productivityColorButton = await selectColorWithKeyboard();
					await waitFor(() => expect(productivityColorButton).toHaveFocus());
				});

				it('should not return focus to the productivity colour button after selecting a colour with keyboard when gate is disabled', async () => {
					failGate('platform_ally_emoji_fixes_various');
					const productivityColorButton = await selectColorWithKeyboard();
					expect(productivityColorButton).not.toHaveFocus();
				});
			});

			it('should not show productivity colour button for non-productivity Atlassian subcategories', async () => {
				const zeroSquareBlue = {
					...baseToneEmoji,
					id: '0_zero_square_blue',
					shortName: ':0_zero_square_blue:',
					name: 'Zero square blue',
				};

				await renderWithIntl(
					<EmojiActions
						{...props}
						toneEmoji={toneEmoji}
						activeCategoryId="ATLASSIAN"
						activeAtlassianSubcategory="Faces"
						selectedProductivityColor="blue"
						productivityColorPreviewEmojis={{
							blue: zeroSquareBlue,
						}}
						onProductivityColorSelected={jest.fn()}
					/>,
				);

				expect(
					screen.queryByRole('button', {
						name: 'Productivity emoji color selector',
					}),
				).toBeNull();
				expect(
					screen.getByLabelText('Choose your skin tone', { exact: false }),
				).toBeInTheDocument();
			});

			it('should keep the productivity colour selector anchored to the button when the page is scrolled', async () => {
				const zeroSquareRed = {
					...baseToneEmoji,
					id: '0_zero_square_red',
					shortName: ':0_zero_square_red:',
					name: 'Zero square red',
				};
				const zeroSquareBlue = {
					...baseToneEmoji,
					id: '0_zero_square_blue',
					shortName: ':0_zero_square_blue:',
					name: 'Zero square blue',
				};

				await renderWithIntl(
					<EmojiActions
						{...props}
						toneEmoji={toneEmoji}
						activeCategoryId="ATLASSIAN"
						activeAtlassianSubcategory="Productivity"
						selectedProductivityColor="blue"
						productivityColorPreviewEmojis={{
							red: zeroSquareRed,
							blue: zeroSquareBlue,
						}}
						onProductivityColorSelected={jest.fn()}
					/>,
				);

				const productivityColorButton = screen.getByRole('button', {
					name: 'Productivity emoji color selector',
				});

				await userEvent.click(productivityColorButton);

				const emojiActions = screen.getByTestId(emojiActionsTestId);
				const productivityColorSelector = screen.getByTestId(productivityColorSelectorTestId);
				const productivityColorPopupPosition = productivityColorSelector.parentElement
					?.parentElement as HTMLElement;
				const productivityColorPopupAnchor =
					productivityColorPopupPosition.parentElement as HTMLElement;

				// JSDOM requires an explicit scroll event after the viewport offset changes.
				fireEvent.scroll(window);
				fireEvent.scroll(emojiActions);

				expect(emojiActions).toContainElement(productivityColorSelector);
				expect(productivityColorPopupAnchor).toContainElement(productivityColorButton);
				expect(productivityColorPopupAnchor).toContainElement(productivityColorPopupPosition);
				expect(productivityColorPopupPosition).toHaveCompiledCss('position', 'absolute');
				expect(productivityColorPopupPosition).toHaveCompiledCss('right', '0');
			});

			it.each(['Objects', 'Logos'])(
				'should show productivity colour button for neighbouring %s Atlassian subcategory',
				async (activeAtlassianSubcategory) => {
					const zeroSquareBlue = {
						...baseToneEmoji,
						id: '0_zero_square_blue',
						shortName: ':0_zero_square_blue:',
						name: 'Zero square blue',
					};

					await renderWithIntl(
						<EmojiActions
							{...props}
							toneEmoji={toneEmoji}
							activeCategoryId="ATLASSIAN"
							activeAtlassianSubcategory={activeAtlassianSubcategory}
							selectedProductivityColor="blue"
							productivityColorPreviewEmojis={{
								blue: zeroSquareBlue,
							}}
							onProductivityColorSelected={jest.fn()}
						/>,
					);

					expect(
						screen.getByRole('button', {
							name: 'Productivity emoji color selector',
						}),
					).toBeInTheDocument();
				},
			);

			it('should not bubble productivity colour selection to document dismiss handlers', async () => {
				const handleProductivityColorSelected = jest.fn();
				const handleDocumentMouseDown = jest.fn();
				const handleDocumentClick = jest.fn();
				const zeroSquareRed = {
					...baseToneEmoji,
					id: '0_zero_square_red',
					shortName: ':0_zero_square_red:',
					name: 'Zero square red',
				};
				const zeroSquareBlue = {
					...baseToneEmoji,
					id: '0_zero_square_blue',
					shortName: ':0_zero_square_blue:',
					name: 'Zero square blue',
				};
				document.addEventListener('mousedown', handleDocumentMouseDown);
				document.addEventListener('click', handleDocumentClick);

				try {
					await renderWithIntl(
						<EmojiActions
							{...props}
							toneEmoji={toneEmoji}
							activeCategoryId="ATLASSIAN"
							activeAtlassianSubcategory="Productivity"
							selectedProductivityColor="blue"
							productivityColorPreviewEmojis={{
								red: zeroSquareRed,
								blue: zeroSquareBlue,
							}}
							onProductivityColorSelected={handleProductivityColorSelected}
						/>,
					);

					await userEvent.click(
						screen.getByRole('button', {
							name: 'Productivity emoji color selector',
						}),
					);

					handleDocumentMouseDown.mockClear();
					handleDocumentClick.mockClear();
					await userEvent.click(screen.getByTestId('productivity-color-red--radio-input'));

					expect(handleProductivityColorSelected).toHaveBeenCalledWith('red');
					expect(handleDocumentMouseDown).not.toHaveBeenCalled();
					expect(handleDocumentClick).not.toHaveBeenCalled();
				} finally {
					document.removeEventListener('mousedown', handleDocumentMouseDown);
					document.removeEventListener('click', handleDocumentClick);
				}
			});

			it('should select productivity colour from colour tile input clicks', async () => {
				const handleProductivityColorSelected = jest.fn();
				const zeroSquareRed = {
					...baseToneEmoji,
					id: '0_zero_square_red',
					shortName: ':0_zero_square_red:',
					name: 'Zero square red',
				};
				const zeroSquareBlue = {
					...baseToneEmoji,
					id: '0_zero_square_blue',
					shortName: ':0_zero_square_blue:',
					name: 'Zero square blue',
				};

				await renderWithIntl(
					<EmojiActions
						{...props}
						toneEmoji={toneEmoji}
						activeCategoryId="ATLASSIAN"
						activeAtlassianSubcategory="Productivity"
						selectedProductivityColor="blue"
						productivityColorPreviewEmojis={{
							red: zeroSquareRed,
							blue: zeroSquareBlue,
						}}
						onProductivityColorSelected={handleProductivityColorSelected}
					/>,
				);

				await userEvent.click(
					screen.getByRole('button', {
						name: 'Productivity emoji color selector',
					}),
				);

				await userEvent.click(screen.getByTestId('productivity-color-red--radio-input'));

				expect(handleProductivityColorSelected).toHaveBeenCalledWith('red');
			});

			it('should not bubble visible productivity colour tile clicks to document dismiss handlers', async () => {
				const handleProductivityColorSelected = jest.fn();
				const handleDocumentMouseDown = jest.fn();
				const handleDocumentClick = jest.fn();
				const zeroSquareRed = {
					...baseToneEmoji,
					id: '0_zero_square_red',
					shortName: ':0_zero_square_red:',
					name: 'Zero square red',
				};
				const zeroSquareBlue = {
					...baseToneEmoji,
					id: '0_zero_square_blue',
					shortName: ':0_zero_square_blue:',
					name: 'Zero square blue',
				};
				document.addEventListener('mousedown', handleDocumentMouseDown);
				document.addEventListener('click', handleDocumentClick);

				try {
					await renderWithIntl(
						<EmojiActions
							{...props}
							toneEmoji={toneEmoji}
							activeCategoryId="ATLASSIAN"
							activeAtlassianSubcategory="Productivity"
							selectedProductivityColor="blue"
							productivityColorPreviewEmojis={{
								red: zeroSquareRed,
								blue: zeroSquareBlue,
							}}
							onProductivityColorSelected={handleProductivityColorSelected}
						/>,
					);

					await userEvent.click(
						screen.getByRole('button', {
							name: 'Productivity emoji color selector',
						}),
					);

					handleDocumentMouseDown.mockClear();
					handleDocumentClick.mockClear();
					await userEvent.click(screen.getByTestId('productivity-color-red--radio-input'));

					expect(handleProductivityColorSelected).toHaveBeenCalledWith('red');
					expect(handleDocumentMouseDown).not.toHaveBeenCalled();
					expect(handleDocumentClick).not.toHaveBeenCalled();
				} finally {
					document.removeEventListener('mousedown', handleDocumentMouseDown);
					document.removeEventListener('click', handleDocumentClick);
				}
			});

			it('should not bubble productivity colour selector surface clicks to document dismiss handlers', async () => {
				const user = userEvent.setup();
				const handleProductivityColorSelected = jest.fn();
				const handleDocumentPointerDown = jest.fn();
				const handleDocumentMouseDown = jest.fn();
				const handleDocumentClick = jest.fn();
				const zeroSquareRed = {
					...baseToneEmoji,
					id: '0_zero_square_red',
					shortName: ':0_zero_square_red:',
					name: 'Zero square red',
				};
				const zeroSquareBlue = {
					...baseToneEmoji,
					id: '0_zero_square_blue',
					shortName: ':0_zero_square_blue:',
					name: 'Zero square blue',
				};
				document.addEventListener('pointerdown', handleDocumentPointerDown, true);
				document.addEventListener('mousedown', handleDocumentMouseDown, true);
				document.addEventListener('click', handleDocumentClick, true);

				try {
					await renderWithIntl(
						<EmojiActions
							{...props}
							toneEmoji={toneEmoji}
							activeCategoryId="ATLASSIAN"
							activeAtlassianSubcategory="Productivity"
							selectedProductivityColor="blue"
							productivityColorPreviewEmojis={{
								red: zeroSquareRed,
								blue: zeroSquareBlue,
							}}
							onProductivityColorSelected={handleProductivityColorSelected}
						/>,
					);

					await userEvent.click(
						screen.getByRole('button', {
							name: 'Productivity emoji color selector',
						}),
					);

					const productivityColorSelector = screen.getByTestId(productivityColorSelectorTestId);
					const productivityColorPopup = productivityColorSelector.parentElement as HTMLElement;

					handleDocumentPointerDown.mockClear();
					handleDocumentMouseDown.mockClear();
					handleDocumentClick.mockClear();
					await user.pointer({ target: productivityColorPopup, keys: '[MouseLeft>]' });
					await user.click(productivityColorPopup);

					expect(handleProductivityColorSelected).not.toHaveBeenCalled();
					expect(handleDocumentPointerDown).not.toHaveBeenCalled();
					expect(handleDocumentMouseDown).not.toHaveBeenCalled();
					expect(handleDocumentClick).not.toHaveBeenCalled();
					expect(screen.getByTestId(productivityColorSelectorTestId)).toBeInTheDocument();
				} finally {
					document.removeEventListener('pointerdown', handleDocumentPointerDown, true);
					document.removeEventListener('mousedown', handleDocumentMouseDown, true);
					document.removeEventListener('click', handleDocumentClick, true);
				}
			});

			it('should allow keyboard navigation and selection in the productivity colour selector', async () => {
				const handleProductivityColorSelected = jest.fn();
				const zeroSquareRed = {
					...baseToneEmoji,
					id: '0_zero_square_red',
					shortName: ':0_zero_square_red:',
					name: 'Zero square red',
				};
				const zeroSquareBlue = {
					...baseToneEmoji,
					id: '0_zero_square_blue',
					shortName: ':0_zero_square_blue:',
					name: 'Zero square blue',
				};

				await renderWithIntl(
					<EmojiActions
						{...props}
						toneEmoji={toneEmoji}
						activeCategoryId="ATLASSIAN"
						activeAtlassianSubcategory="Productivity"
						selectedProductivityColor="blue"
						productivityColorPreviewEmojis={{
							red: zeroSquareRed,
							blue: zeroSquareBlue,
						}}
						onProductivityColorSelected={handleProductivityColorSelected}
					/>,
				);

				await userEvent.click(
					screen.getByRole('button', {
						name: 'Productivity emoji color selector',
					}),
				);

				const blueRadio = screen.getByTestId('productivity-color-blue--radio-input');
				const redRadio = screen.getByTestId('productivity-color-red--radio-input');

				expect(blueRadio).not.toHaveFocus();

				await userEvent.tab();

				expect(blueRadio).toHaveFocus();

				await userEvent.keyboard('{ArrowLeft}');

				expect(redRadio).toHaveFocus();
				expect(handleProductivityColorSelected).not.toHaveBeenCalled();

				await userEvent.keyboard('{Enter}');

				expect(handleProductivityColorSelected).toHaveBeenCalledWith('red');
				expect(
					screen.getByRole('button', {
						name: 'Productivity emoji color selector',
					}),
				).not.toHaveFocus();
			});

			it('should focus the selected productivity colour when opened by keyboard', async () => {
				const handleProductivityColorSelected = jest.fn();
				const zeroSquareRed = {
					...baseToneEmoji,
					id: '0_zero_square_red',
					shortName: ':0_zero_square_red:',
					name: 'Zero square red',
				};
				const zeroSquareBlue = {
					...baseToneEmoji,
					id: '0_zero_square_blue',
					shortName: ':0_zero_square_blue:',
					name: 'Zero square blue',
				};

				await renderWithIntl(
					<EmojiActions
						{...props}
						toneEmoji={toneEmoji}
						activeCategoryId="ATLASSIAN"
						activeAtlassianSubcategory="Productivity"
						selectedProductivityColor="blue"
						productivityColorPreviewEmojis={{
							red: zeroSquareRed,
							blue: zeroSquareBlue,
						}}
						onProductivityColorSelected={handleProductivityColorSelected}
					/>,
				);

				const productivityColorButton = screen.getByRole('button', {
					name: 'Productivity emoji color selector',
				});
				productivityColorButton.focus();

				await userEvent.keyboard(' ');

				const blueRadio = screen.getByTestId('productivity-color-blue--radio-input');
				const redRadio = screen.getByTestId('productivity-color-red--radio-input');

				expect(blueRadio).toHaveFocus();

				await userEvent.keyboard('{ArrowLeft}');

				expect(redRadio).toHaveFocus();
				expect(handleProductivityColorSelected).not.toHaveBeenCalled();

				await userEvent.keyboard('{Enter}');

				expect(handleProductivityColorSelected).toHaveBeenCalledWith('red');
			});

			it('handles Escape on the colour trigger after the selector was opened with a pointer', async () => {
				passGate('platform_ally_emoji_fixes_various');
				const onParentKeyDown = jest.fn();
				renderWithIntl(
					<div onKeyDown={onParentKeyDown}>
						<EmojiActions
							{...props}
							activeCategoryId="ATLASSIAN"
							activeAtlassianSubcategory="Productivity"
							selectedProductivityColor="blue"
							productivityColorPreviewEmojis={{ blue: baseToneEmoji }}
							onProductivityColorSelected={jest.fn()}
						/>
					</div>,
				);
				const trigger = screen.getByRole('button', { name: 'Productivity emoji color selector' });

				await userEvent.click(trigger);
				expect(trigger).toHaveAttribute('aria-expanded', 'true');
				expect(trigger).toHaveFocus();

				await userEvent.keyboard('{Escape}');

				expect(trigger).toHaveAttribute('aria-expanded', 'false');
				expect(screen.queryByTestId(productivityColorSelectorTestId)).not.toBeInTheDocument();
				expect(trigger).toHaveFocus();
				expect(onParentKeyDown).not.toHaveBeenCalled();
			});

			it('should close the productivity colour selector, stop propagation, and restore trigger focus on Escape', async () => {
				passGate('platform_ally_emoji_fixes_various');
				const handleParentKeyDown = jest.fn();
				const zeroSquareBlue = {
					...baseToneEmoji,
					id: '0_zero_square_blue',
					shortName: ':0_zero_square_blue:',
					name: 'Zero square blue',
				};

				await renderWithIntl(
					<div onKeyDown={handleParentKeyDown}>
						<EmojiActions
							{...props}
							toneEmoji={toneEmoji}
							activeCategoryId="ATLASSIAN"
							activeAtlassianSubcategory="Productivity"
							selectedProductivityColor="blue"
							productivityColorPreviewEmojis={{ blue: zeroSquareBlue }}
							onProductivityColorSelected={jest.fn()}
						/>
					</div>,
				);

				const productivityColorButton = screen.getByRole('button', {
					name: 'Productivity emoji color selector',
				});
				productivityColorButton.focus();
				await userEvent.keyboard('{Enter}');

				const selectedColor = screen.getByTestId('productivity-color-blue--radio-input');
				expect(selectedColor).toHaveFocus();
				handleParentKeyDown.mockClear();

				await userEvent.keyboard('{Escape}');

				expect(screen.queryByTestId(productivityColorSelectorTestId)).toBeNull();
				expect(productivityColorButton).toHaveAttribute('aria-expanded', 'false');
				expect(productivityColorButton).toHaveFocus();
				expect(handleParentKeyDown).not.toHaveBeenCalled();
			});

			it('should preserve Escape propagation when the productivity colour selector fix is disabled', async () => {
				failGate('platform_ally_emoji_fixes_various');
				const handleParentKeyDown = jest.fn();
				const zeroSquareBlue = {
					...baseToneEmoji,
					id: '0_zero_square_blue',
					shortName: ':0_zero_square_blue:',
					name: 'Zero square blue',
				};

				await renderWithIntl(
					<div onKeyDown={handleParentKeyDown}>
						<EmojiActions
							{...props}
							toneEmoji={toneEmoji}
							activeCategoryId="ATLASSIAN"
							activeAtlassianSubcategory="Productivity"
							selectedProductivityColor="blue"
							productivityColorPreviewEmojis={{ blue: zeroSquareBlue }}
							onProductivityColorSelected={jest.fn()}
						/>
					</div>,
				);

				const productivityColorButton = screen.getByRole('button', {
					name: 'Productivity emoji color selector',
				});
				productivityColorButton.focus();
				await userEvent.keyboard('{Enter}');
				handleParentKeyDown.mockClear();

				await userEvent.keyboard('{Escape}');

				expect(screen.getByTestId(productivityColorSelectorTestId)).toBeInTheDocument();
				expect(handleParentKeyDown).toHaveBeenCalledTimes(1);
			});
		});
	});
});
