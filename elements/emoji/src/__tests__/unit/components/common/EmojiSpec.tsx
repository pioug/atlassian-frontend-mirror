import React from 'react';

import { cleanup, createEvent, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { mockAllIsIntersecting } from 'react-intersection-observer/test-utils';
import { IntlProvider } from 'react-intl';

import { mockExpDisabled } from '@atlassian/experiment-test-utils/mock-exp-disabled';
import { mockExpEnabled } from '@atlassian/experiment-test-utils/mock-exp-enabled';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { RENDER_EMOJI_DELETE_BUTTON_TESTID } from '../../../../components/common/DeleteButton';
import Emoji from '../../../../components/common/Emoji';
import { commonSelectedStyles } from '../../../../components/common/styles';
import browserSupport from '../../../../util/browser-support';
import * as isSSRModule from '../../../../util/is-ssr';

import '@testing-library/jest-dom';

import { spriteEmoji, imageEmoji } from '../../_test-data';
import { renderWithIntl } from '../../_testing-library';

describe('<Emoji />', () => {
	beforeAll(() => {
		browserSupport.supportsIntersectionObserver = true;
	});

	afterEach(() => {
		cleanup();
		jest.restoreAllMocks();
	});

	it('selects an interactive emoji with Enter or Space and ignores unrelated keys', () => {
		const onSelected = jest.fn();
		const result = renderWithIntl(
			<Emoji emoji={imageEmoji} onSelected={onSelected} shouldBeInteractive />,
		);
		const button = result.getByRole('button');

		// The assertion checks whether this DOM event was canceled.
		expect(fireEvent.keyDown(button, { key: 'ArrowLeft' })).toBe(true);
		expect(onSelected).not.toHaveBeenCalled();
		expect(fireEvent.keyDown(button, { key: 'Enter' })).toBe(false);
		expect(fireEvent.keyDown(button, { key: ' ' })).toBe(false);
		expect(onSelected).toHaveBeenCalledTimes(2);
		expect(onSelected).toHaveBeenLastCalledWith(
			expect.objectContaining({ id: imageEmoji.id }),
			imageEmoji,
			expect.anything(),
		);
	});

	describe('as sprite', () => {
		it('should use spritesheet if present', async () => {
			const result = await renderWithIntl(<Emoji emoji={spriteEmoji} />);
			const component = result.getByTestId(`sprite-emoji-${spriteEmoji.shortName}`);
			expect(component.firstChild).toHaveStyle(
				`background-image: url(https://path-to-spritesheet.png)`,
			);
		});

		it('should use percentage for background-position', async () => {
			const result = await renderWithIntl(<Emoji emoji={spriteEmoji} />);
			const component = result.getByTestId(`sprite-emoji-${spriteEmoji.shortName}`);
			expect(component.firstChild).toHaveStyle(`background-position: 20% 20%`);
		});

		it('should use zoom the background image', async () => {
			const result = await renderWithIntl(<Emoji emoji={spriteEmoji} />);
			const component = result.getByTestId(`sprite-emoji-${spriteEmoji.shortName}`);
			expect(component.firstChild).toHaveStyle(`background-size: 600% 600%`);
		});

		it('should be selected', async () => {
			const result = await renderWithIntl(<Emoji emoji={spriteEmoji} selected={true} />);
			const component = result.getByTestId(`sprite-emoji-${spriteEmoji.shortName}`);
			expect(component).toHaveClass(commonSelectedStyles);
		});

		it('should be wrapped in a tooltip if showTooltip is set to true', async () => {
			mockExpDisabled('platform_editor_emoji_hover_show_tooltip');
			const result = await renderWithIntl(<Emoji emoji={spriteEmoji} showTooltip={true} />);
			expect(result.getByTitle(':grimacing:')).toBeDefined();
		});

		it('should not be wrapped in a tooltip if showTooltip is not set', async () => {
			const result = await renderWithIntl(<Emoji emoji={spriteEmoji} />);
			const component = result.getByTestId(`sprite-emoji-${spriteEmoji.shortName}`);
			expect(component).not.toHaveAttribute('title');
		});
	});

	describe('as image', () => {
		it('should use image by default', async () => {
			const result = await renderWithIntl(<Emoji emoji={imageEmoji} />);
			mockAllIsIntersecting(true);
			const image = result.getByAltText(imageEmoji.name);
			expect(image).toHaveAttribute('src', 'https://path-to-image.png');
		});

		it('should have emoji class', async () => {
			const result = await renderWithIntl(<Emoji emoji={imageEmoji} />);
			mockAllIsIntersecting(true);
			const image = result.getByAltText(imageEmoji.name);
			expect(image).toHaveClass('emoji');
		});

		it('should have "data-emoji-short-name" attribute', async () => {
			const result = await renderWithIntl(<Emoji emoji={imageEmoji} />);
			mockAllIsIntersecting(true);
			const image = result.getByAltText(imageEmoji.name);
			expect(image).toHaveAttribute('data-emoji-short-name', ':grimacing:');
		});

		it('should use altRepresentation image if fitToHeight is larger than representation height', async () => {
			const result = await renderWithIntl(<Emoji emoji={imageEmoji} fitToHeight={26} />);
			mockAllIsIntersecting(true);
			const image = result.getByAltText(imageEmoji.name);
			expect(image).toHaveAttribute('src', 'https://alt-path-to-image.png');
		});

		it('should be selected', async () => {
			const result = renderWithIntl(<Emoji emoji={imageEmoji} selected={true} />);
			mockAllIsIntersecting(true);
			const imageWrapper = result.getByTestId(`image-emoji-${imageEmoji.shortName}`);
			expect(imageWrapper).toHaveClass(commonSelectedStyles);
		});

		it('should be wrapped in a tooltip if showTooltip is set to true', async () => {
			const result = renderWithIntl(<Emoji emoji={imageEmoji} showTooltip={true} />);
			const imageWrapper = result.getByTestId(`image-emoji-${imageEmoji.shortName}`);
			expect(imageWrapper).toHaveAttribute('title', ':grimacing:');
		});

		it('should not be wrapped in a tooltip if showTooltip is not set', async () => {
			const result = renderWithIntl(<Emoji emoji={imageEmoji} />);
			const imageWrapper = result.getByTestId(`image-emoji-${imageEmoji.shortName}`);
			expect(imageWrapper).not.toHaveAttribute('title');
		});

		describe('with platform_editor_emoji_hover_show_tooltip enabled', () => {
			beforeEach(() => {
				mockExpEnabled('platform_editor_emoji_hover_show_tooltip');
			});

			it('should render an ADS tooltip (no native title) when showTooltip is set', async () => {
				const user = userEvent.setup();
				const result = renderWithIntl(<Emoji emoji={imageEmoji} showTooltip={true} />);
				const imageWrapper = result.getByTestId(`image-emoji-${imageEmoji.shortName}`);

				// The native title fallback must not be used when the experiment is enabled.
				expect(imageWrapper).not.toHaveAttribute('title');

				// The ADS Tooltip only renders its content once the trigger is hovered/focused.
				await user.hover(imageWrapper);

				expect(await result.findByText(':grimacing:')).toBeInTheDocument();
			});

			it('should fall back to the emoji name for tooltip content when shortName is missing', async () => {
				const user = userEvent.setup();
				const emojiWithoutShortName = {
					...imageEmoji,
					shortName: '',
					name: 'grimacing face',
				};
				const result = renderWithIntl(<Emoji emoji={emojiWithoutShortName} showTooltip={true} />);

				const imageWrapper = result.getByTestId(`image-emoji-${emojiWithoutShortName.shortName}`);
				await user.hover(imageWrapper);

				expect(await result.findByText('grimacing face')).toBeInTheDocument();
			});

			it('should not use the native title even when showTooltip is set', async () => {
				const result = renderWithIntl(<Emoji emoji={imageEmoji} showTooltip={true} />);
				const imageWrapper = result.getByTestId(`image-emoji-${imageEmoji.shortName}`);
				expect(imageWrapper).not.toHaveAttribute('title');
			});

			it('should not render a tooltip when showTooltip is not set', async () => {
				const result = renderWithIntl(<Emoji emoji={imageEmoji} />);
				const imageWrapper = result.getByTestId(`image-emoji-${imageEmoji.shortName}`);
				expect(imageWrapper).not.toHaveAttribute('title');
				expect(imageWrapper).not.toHaveAttribute('aria-describedby');
				expect(result.queryByText(':grimacing:')).not.toBeInTheDocument();
			});
		});

		it('should show delete button is showDelete is passed in', async () => {
			const result = await renderWithIntl(<Emoji emoji={imageEmoji} showDelete={true} />);
			const deleteBtn = result.getByTestId(RENDER_EMOJI_DELETE_BUTTON_TESTID);
			expect(deleteBtn).toBeDefined();
		});

		it('should not show delete button if showDelete is not passed in', async () => {
			const result = await renderWithIntl(<Emoji emoji={imageEmoji} />);
			expect(result.queryByTestId(RENDER_EMOJI_DELETE_BUTTON_TESTID)).toBeNull();
		});

		it('should automatically set width to auto if autoWidth is true during SSR', async () => {
			const isSSRSpy = jest.spyOn(isSSRModule, 'isSSR').mockReturnValue(true);

			const result = await renderWithIntl(<Emoji emoji={imageEmoji} fitToHeight={25} autoWidth />);
			const image = result.getByAltText(imageEmoji.name);
			expect(image).toHaveAttribute('width', 'auto');
			expect(image).toHaveAttribute('height', '25');

			isSSRSpy.mockRestore();
		});

		it('should disable lazy load if disableLazyLoad is true', async () => {
			const result = await renderWithIntl(<Emoji emoji={imageEmoji} disableLazyLoad />);
			const image = result.getByAltText(imageEmoji.name);
			expect(image).toHaveAttribute('loading', 'eager');
		});

		it('should call onLoadSuccess handler if image is fetched succesfully', async () => {
			const onLoadSuccess = jest.fn();
			const result = await renderWithIntl(
				<Emoji emoji={imageEmoji} disableLazyLoad onLoadSuccess={onLoadSuccess} />,
			);
			const image = result.getByAltText(imageEmoji.name);
			if (image) {
				// The browser emits image load and error events independently of user input.
				fireEvent.load(image);
			}
			expect(onLoadSuccess).toHaveBeenCalled();
		});

		it('should prevent mouse down from moving focus when requested', async () => {
			const onSelected = jest.fn();
			const result = await renderWithIntl(
				<Emoji
					emoji={imageEmoji}
					onSelected={onSelected}
					preventFocusOnMouseDown
					shouldBeInteractive
				/>,
			);
			const emoji = result.getByTestId(`image-emoji-${imageEmoji.shortName}`);
			const event = createEvent.mouseDown(emoji, { button: 0 });

			fireEvent(emoji, event);

			expect(event.defaultPrevented).toBe(true);
			expect(onSelected).toHaveBeenCalled();
		});
	});

	describe('accessibility', () => {
		it.each([
			{ type: 'image', emoji: imageEmoji },
			{ type: 'sprite', emoji: spriteEmoji },
		])('describes non-interactive $type emoji when the gate is enabled', ({ type, emoji }) => {
			passGate('platform_emoji_descriptive_image_labels');
			renderWithIntl(<Emoji emoji={emoji} />);

			expect(screen.getByTestId(`${type}-emoji-${emoji.shortName}`)).toHaveAccessibleName(
				`Emoji ${emoji.name}`,
			);
		});

		it('uses the localized image label template to position the emoji name', () => {
			passGate('platform_emoji_descriptive_image_labels');
			render(
				<IntlProvider locale="fr" messages={{ 'fabric.emoji.image.label': '{name} (émoji)' }}>
					<Emoji emoji={spriteEmoji} />
				</IntlProvider>,
			);

			expect(screen.getByRole('img')).toHaveAccessibleName(`${spriteEmoji.name} (émoji)`);
		});

		it.each([
			{ type: 'image', emoji: imageEmoji },
			{ type: 'sprite', emoji: spriteEmoji },
		])('preserves the legacy $type emoji label when the gate is disabled', ({ type, emoji }) => {
			failGate('platform_emoji_descriptive_image_labels');
			renderWithIntl(<Emoji emoji={emoji} />);

			expect(screen.getByTestId(`${type}-emoji-${emoji.shortName}`)).toHaveAccessibleName(
				`Change emoji, currently ${emoji.name}`,
			);
		});

		it.each([undefined, ''])(
			'falls back to the short name when the descriptive name is %s',
			(name) => {
				passGate('platform_emoji_descriptive_image_labels');
				renderWithIntl(<Emoji emoji={{ ...spriteEmoji, name }} />);

				expect(screen.getByRole('img')).toHaveAccessibleName(`Emoji ${spriteEmoji.shortName}`);
			},
		);

		it.each([true, false])(
			'preserves interactive labels with the gate set to %s',
			(gateEnabled) => {
				if (gateEnabled) {
					passGate('platform_emoji_descriptive_image_labels');
				} else {
					failGate('platform_emoji_descriptive_image_labels');
				}
				renderWithIntl(<Emoji emoji={imageEmoji} shouldBeInteractive />);

				expect(screen.getByRole('button')).toHaveAccessibleName(
					`Change emoji, currently ${imageEmoji.name}`,
				);
			},
		);

		it.each([true, false])(
			'labels static emoji without Intl with the gate set to %s',
			(gateEnabled) => {
				if (gateEnabled) {
					passGate('platform_emoji_descriptive_image_labels');
				} else {
					failGate('platform_emoji_descriptive_image_labels');
				}
				render(<Emoji emoji={spriteEmoji} />);

				expect(screen.getByRole('img')).toHaveAccessibleName(
					gateEnabled ? spriteEmoji.name : spriteEmoji.shortName,
				);
			},
		);

		it('keeps editor emoji unlabelled', () => {
			renderWithIntl(<Emoji emoji={spriteEmoji} editorEmoji />);
			const emoji = screen.getByTestId(`sprite-emoji-${spriteEmoji.shortName}`);

			expect(emoji).not.toHaveAttribute('role');
			expect(emoji).not.toHaveAttribute('aria-label');
		});

		it('should have img role if not interactive', async () => {
			const result = await renderWithIntl(<Emoji emoji={imageEmoji} />);
			mockAllIsIntersecting(true);
			const emoji = result.getByTestId(`image-emoji-${imageEmoji.shortName}`);
			expect(emoji).toHaveAttribute('role', 'img');
		});

		it('should have button role if interactive', async () => {
			await renderWithIntl(<Emoji emoji={imageEmoji} shouldBeInteractive />);
			mockAllIsIntersecting(true);
			const emoji = screen.getByTestId(`image-emoji-${imageEmoji.shortName}`);
			expect(emoji).toHaveAttribute('role', 'button');
		});

		it('should render the image as decorative when interactive and the gate is enabled', async () => {
			passGate('platform_ally_emoji_fixes_various');
			await renderWithIntl(<Emoji emoji={imageEmoji} shouldBeInteractive />);
			mockAllIsIntersecting(true);
			const emoji = screen.getByTestId(`image-emoji-${imageEmoji.shortName}`);
			const image = emoji.querySelector('img');

			expect(emoji).toHaveAccessibleName();
			expect(image).toHaveAttribute('alt', '');
			expect(image).toHaveAttribute('data-emoji-short-name', imageEmoji.shortName);
			expect(image).toHaveAttribute('data-emoji-id', imageEmoji.id);
			expect(image).toHaveAttribute('data-emoji-text', imageEmoji.fallback);
		});

		it('should retain the image alt text when the decorative image gate is disabled', async () => {
			failGate('platform_ally_emoji_fixes_various');
			await renderWithIntl(<Emoji emoji={imageEmoji} shouldBeInteractive />);
			mockAllIsIntersecting(true);
			const emoji = screen.getByTestId(`image-emoji-${imageEmoji.shortName}`);
			const image = emoji.querySelector('img');

			expect(image).toHaveAttribute('alt', imageEmoji.name);
		});

		it('should not have any accessibility violations for sprite emoji', async () => {
			passGate('platform_emoji_descriptive_image_labels');
			renderWithIntl(<Emoji emoji={spriteEmoji} />);
			const component = screen.getByTestId(`sprite-emoji-${spriteEmoji.shortName}`);

			await expect(component).toBeAccessible();
		});

		it('should not have any accessibility violations for image emoji', async () => {
			passGate('platform_emoji_descriptive_image_labels');
			renderWithIntl(<Emoji emoji={imageEmoji} />);
			const component = screen.getByTestId(`image-emoji-${imageEmoji.shortName}`);

			await expect(component).toBeAccessible();
		});

		it('should render decorative image emoji without accessible labels', async () => {
			const result = await renderWithIntl(<Emoji emoji={imageEmoji} isDecorative />);
			mockAllIsIntersecting(true);
			const emoji = result.getByTestId(`image-emoji-${imageEmoji.shortName}`);
			expect(emoji).not.toHaveAttribute('aria-label');
			expect(emoji).toHaveAttribute('role', 'presentation');
			expect(result.getByAltText('')).toBeInTheDocument();
		});

		it('should render decorative sprite emoji without an accessible label', async () => {
			const result = await renderWithIntl(<Emoji emoji={spriteEmoji} isDecorative />);
			const emoji = result.getByTestId(`sprite-emoji-${spriteEmoji.shortName}`);
			expect(emoji).not.toHaveAttribute('aria-label');
			expect(emoji).toHaveAttribute('role', 'presentation');
		});

		it('should retain accessible labels when isDecorative is false', async () => {
			const result = await renderWithIntl(<Emoji emoji={imageEmoji} isDecorative={false} />);
			mockAllIsIntersecting(true);
			const emoji = result.getByTestId(`image-emoji-${imageEmoji.shortName}`);
			expect(emoji).toHaveAttribute('aria-label');
			expect(emoji).toHaveAttribute('role', 'img');
			expect(result.getByAltText(imageEmoji.name)).toBeInTheDocument();
		});
	});
});
