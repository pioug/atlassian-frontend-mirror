import React from 'react';

import { fireEvent, waitFor, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { mockAllIsIntersecting } from 'react-intersection-observer/test-utils';
import * as sinon from 'sinon';

import EmojiResource from '../../../../api/EmojiResource';
import CachingEmoji from '../../../../components/common/CachingEmoji';
import { type EmojiContext } from '../../../../components/common/internal-types';
import type { EmojiContextType } from '../../../../context/EmojiContext';
import { EmojiContextProvider } from '../../../../context/EmojiContextProvider';
import type { EmojiDescription } from '../../../../types';
import * as samplingUfo from '../../../../util/analytics/samplingUfo';
import { ufoExperiences } from '../../../../util/analytics/ufoExperiences';
import browserSupport from '../../../../util/browser-support';
import * as constants from '../../../../util/constants';
import { imageEmoji, mediaEmoji } from '../../_test-data';
import { renderWithIntl } from '../../_testing-library';

jest.mock('../../../../util/constants', () => {
	const originalModule = jest.requireActual('../../../../util/constants');
	return {
		...originalModule,
		SAMPLING_RATE_EMOJI_RENDERED_EXP: 1,
	};
});

const mockConstants = constants as {
	SAMPLING_RATE_EMOJI_RENDERED_EXP: number;
};

describe('CachingEmoji accessibility', () => {
	it('exposes a named cached image and supports keyboard selection in interactive mode', async () => {
		const user = userEvent.setup();
		const onSelected = jest.fn();
		const { container, rerender } = renderWithIntl(<CachingEmoji emoji={imageEmoji} />);
		expect(screen.getByRole('img', { name: 'Change emoji, currently Grimacing' })).toBeVisible();
		await expect(container).toBeAccessible();

		rerender(<CachingEmoji emoji={imageEmoji} shouldBeInteractive onSelected={onSelected} />);
		const emoji = screen.getByRole('button', { name: 'Change emoji, currently Grimacing' });
		await user.tab();
		expect(emoji).toHaveFocus();
		await user.keyboard('{Enter}');
		expect(onSelected).toHaveBeenCalledTimes(1);
		await expect(container).toBeAccessible();
	});
});

// Skipping as tests timing out due to open handles (#hot-112198)
describe.skip('<CachingEmoji />', () => {
	beforeAll(() => {
		browserSupport.supportsIntersectionObserver = true;
	});

	describe('Non-media emoji', () => {
		it('CachingMediaEmoji not used, just an Emoji rendered', async () => {
			const result = await renderWithIntl(<CachingEmoji emoji={imageEmoji} />);
			mockAllIsIntersecting(true);
			expect(result).not.toBeNull();
			const image = result.getByAltText('Grimacing');
			expect(image).not.toBeNull();
			expect(image).toHaveAttribute('src', imageEmoji.representation.imagePath);
		});
	});

	describe('Media emoji', () => {
		beforeEach(() => {
			mockConstants.SAMPLING_RATE_EMOJI_RENDERED_EXP = 1;
			samplingUfo.clearSampled();
			jest.clearAllMocks();
		});
		it('renders nothing if context is missing', async () => {
			const result = await renderWithIntl(<CachingEmoji emoji={mediaEmoji} />);
			expect(result.container.children.length).toEqual(0);
		});

		describe('with a valid provider', () => {
			const createEmojiContextWrapperRenderer = async (
				emojiContextValue: EmojiContextType,
				emojiDescription: EmojiDescription,
			) => {
				const component = await renderWithIntl(
					<EmojiContextProvider emojiContextValue={emojiContextValue}>
						<CachingEmoji emoji={emojiDescription} />
					</EmojiContextProvider>,
				);
				mockAllIsIntersecting(true);
				return component;
			};

			let emojiProviderStub: sinon.SinonStubbedInstance<EmojiResource>;
			beforeEach(() => {
				emojiProviderStub = sinon.createStubInstance(EmojiResource);
			});

			it('Renders placeholder emoji tokenisation transform fails to parse emoji description', async () => {
				emojiProviderStub.getMediaEmojiDescriptionURLWithInlineToken.returns(Promise.reject());
				const emojiContextValue = {
					emoji: {
						emojiProvider: emojiProviderStub,
					},
				};
				const result = await createEmojiContextWrapperRenderer(emojiContextValue, mediaEmoji);

				const span = await result.findByTitle('');
				expect(span).toHaveAttribute('aria-label', ':media:');
			});

			it('renders caching emoji when emoji decription can be transformed', async () => {
				emojiProviderStub.getMediaEmojiDescriptionURLWithInlineToken.returns(
					Promise.resolve({
						...mediaEmoji,
						representation: {
							...mediaEmoji.representation,
							mediaPath: `${mediaEmoji.representation.mediaPath}&token=abc&client=def`,
						},
					}),
				);
				const emojiContextValue = {
					emoji: {
						emojiProvider: emojiProviderStub,
					},
				};
				const result = await createEmojiContextWrapperRenderer(emojiContextValue, mediaEmoji);

				const image = await result.findByAltText('Media example');

				expect(image).toHaveAttribute(
					'src',
					'https://media.example.com/path-to-image.png&token=abc&client=def',
				);
			});

			it('should success rendered emoji UFO experience', async () => {
				const experience = ufoExperiences['emoji-rendered'].getInstance(
					mediaEmoji.id || mediaEmoji.shortName,
				);
				const startSpy = jest.spyOn(experience, 'start');
				const successSpy = jest.spyOn(experience, 'success');
				emojiProviderStub.optimisticMediaRendering.returns(true);
				emojiProviderStub.getMediaEmojiDescriptionURLWithInlineToken.returns(
					Promise.resolve({
						...mediaEmoji,
						representation: {
							...mediaEmoji.representation,
							mediaPath: `${mediaEmoji.representation.mediaPath}&token=abc&client=def`,
						},
					}),
				);

				const emojiContextValue = {
					emoji: {
						emojiProvider: emojiProviderStub,
					},
				};

				const result = await createEmojiContextWrapperRenderer(emojiContextValue, mediaEmoji);
				const image = await result.findByAltText('Media example');

				// The browser emits image load and error events independently of user input.
				fireEvent(image as Element, new Event('load'));

				expect(startSpy).toHaveBeenCalled();
				expect(successSpy).toHaveBeenCalled();
			});

			it('should fail rendered emoji UFO experience when image is failed to load', async () => {
				const experience = ufoExperiences['emoji-rendered'].getInstance(
					mediaEmoji.id || mediaEmoji.shortName,
				);
				const startSpy = jest.spyOn(experience, 'start');
				const successSpy = jest.spyOn(experience, 'success');
				const failureSpy = jest.spyOn(experience, 'failure');
				emojiProviderStub.optimisticMediaRendering.returns(true);
				emojiProviderStub.getMediaEmojiDescriptionURLWithInlineToken.returns(
					Promise.resolve({
						...mediaEmoji,
						representation: {
							...mediaEmoji.representation,
							mediaPath: `${mediaEmoji.representation.mediaPath}&token=abc&client=def`,
						},
					}),
				);

				const emojiContextValue = {
					emoji: {
						emojiProvider: emojiProviderStub,
					},
				};

				const result = await createEmojiContextWrapperRenderer(emojiContextValue, mediaEmoji);

				const image = await result.findByAltText('Media example');

				fireEvent(image as Element, new Event('error'));

				expect(startSpy).toHaveBeenCalled();
				expect(successSpy).not.toHaveBeenCalled();
				expect(failureSpy).toHaveBeenCalled();
			});

			it('should abort rendered emoji UFO experience on unmount', async () => {
				const experience = ufoExperiences['emoji-rendered'].getInstance(
					mediaEmoji.id || mediaEmoji.shortName,
				);
				const startSpy = jest.spyOn(experience, 'start');
				const abortSpy = jest.spyOn(experience, 'abort');
				emojiProviderStub.optimisticMediaRendering.returns(true);
				emojiProviderStub.getMediaEmojiDescriptionURLWithInlineToken.returns(
					Promise.resolve({
						...mediaEmoji,
						representation: {
							...mediaEmoji.representation,
							mediaPath: `${mediaEmoji.representation.mediaPath}&token=abc&client=def`,
						},
					}),
				);

				const emojiContextValue = {
					emoji: {
						emojiProvider: emojiProviderStub,
					},
				};

				const result = await createEmojiContextWrapperRenderer(emojiContextValue, mediaEmoji);

				result.unmount();
				expect(startSpy).toHaveBeenCalled();
				expect(abortSpy).toHaveBeenCalled();
			});

			it('should fail rendered emoji UFO experience on render issue', async () => {
				const renderError = new Error(`I'm error`);
				const emojiContext = {
					emoji: {
						emojiProvider: {
							optimisticMediaRendering: jest.fn().mockReturnValue(true),
							getMediaEmojiDescriptionURLWithInlineToken: jest
								.fn()
								.mockRejectedValueOnce(renderError),
						},
					},
				} as unknown as EmojiContext;
				const experience = ufoExperiences['emoji-rendered'].getInstance(
					mediaEmoji.id || mediaEmoji.shortName,
				);

				const startSpy = jest.spyOn(experience, 'start');
				const failureSpy = jest.spyOn(experience, 'failure');

				renderWithIntl(
					<EmojiContextProvider emojiContextValue={emojiContext}>
						<CachingEmoji emoji={mediaEmoji} />
					</EmojiContextProvider>,
				);

				expect(startSpy).toHaveBeenCalled();
				await waitFor(() => expect(failureSpy).toHaveBeenCalled());
			});
		});
	});
});

describe('Offline', () => {
	it('should render fallback if src is unavailable', async () => {
		const result = await renderWithIntl(<CachingEmoji emoji={imageEmoji} />);
		expect(result).not.toBeNull();
		const image = result.getByAltText('Grimacing');
		fireEvent.error(image);
		const fallback = result.getByText('😬');
		expect(fallback).not.toBeNull();
	});
});

describe('CachingEmoji with a media provider', () => {
	const renderMediaEmoji = (emojiProvider: EmojiResource) =>
		renderWithIntl(
			<EmojiContextProvider emojiContextValue={{ emoji: { emojiProvider } }}>
				<CachingEmoji emoji={mediaEmoji} />
			</EmojiContextProvider>,
		);

	it('replaces the placeholder with the tokenized image and restores it on image failure', async () => {
		const provider = sinon.createStubInstance(EmojiResource);
		provider.getMediaEmojiDescriptionURLWithInlineToken.resolves(imageEmoji);
		renderMediaEmoji(provider);

		expect(screen.getByRole('status', { name: mediaEmoji.shortName })).toBeInTheDocument();
		const image = await screen.findByAltText(imageEmoji.name);
		expect(image).toHaveAttribute('src', imageEmoji.representation.imagePath);
		expect(screen.queryByRole('status')).toBeNull();

		fireEvent.error(image);
		expect(screen.getByRole('status', { name: mediaEmoji.shortName })).toBeInTheDocument();
	});

	it('retains the placeholder if the token request fails', async () => {
		const provider = sinon.createStubInstance(EmojiResource);
		provider.getMediaEmojiDescriptionURLWithInlineToken.rejects(new Error('Token expired'));
		renderMediaEmoji(provider);

		await waitFor(() =>
			expect(provider.getMediaEmojiDescriptionURLWithInlineToken.calledWith(mediaEmoji)).toBe(true),
		);
		expect(screen.getByRole('status', { name: mediaEmoji.shortName })).toBeInTheDocument();
		expect(screen.queryByRole('img')).toBeNull();
	});
});
