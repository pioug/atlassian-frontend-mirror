import React from 'react';

import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IntlProvider } from 'react-intl';

import type { EmojiProvider } from '@atlaskit/emoji/types';
import { getTestEmojiResource } from '@atlaskit/util-data-test/get-test-emoji-resource';

import { getReactionSummary } from '../MockReactionsClient';
import { DefaultReactions } from '../shared/constants';
import { type ReactionSummary } from '../types';
import { RENDER_COUNTER_TESTID } from './Counter';
import {
	ReactionSummaryButton,
	RENDER_SUMMARY_BUTTON_TESTID,
	RENDER_SUMMARY_EMOJI_TESTID,
} from './ReactionSummaryButton';

jest.mock('./ReactionParticleEffect', () => {
	return {
		ReactionParticleEffect: () => <>ReactionParticleEffect</>,
	};
});

/**
 * Pre defined selected emoji ids
 */
const reactions: ReactionSummary[] = [
	// @ts-expect-error - TS2532 - Object is possibly undefined.
	getReactionSummary(DefaultReactions[0].shortName, 5, false),
	// @ts-expect-error - TS2532 - Object is possibly undefined.
	getReactionSummary(DefaultReactions[1].shortName, 4, true),
	// @ts-expect-error - TS2532 - Object is possibly undefined.
	getReactionSummary(DefaultReactions[2].shortName, 3, false),
	// @ts-expect-error - TS2532 - Object is possibly undefined.
	getReactionSummary(DefaultReactions[3].shortName, 10, true),
];

const mockOnClick = jest.fn();

describe('ReactionSummaryButton', () => {
	const renderComponent = (extraProps = {}) =>
		render(
			<IntlProvider locale="en">
				<ReactionSummaryButton
					emojiProvider={getTestEmojiResource() as Promise<EmojiProvider>}
					reactions={reactions}
					onClick={mockOnClick}
					{...extraProps}
				/>
			</IntlProvider>,
		);

	it('should capture and report a11y violations', async () => {
		const mockReactions: ReactionSummary[] = [
			{
				emojiId: '1',
				count: 5,
				ari: 'mock-ari-1',
				containerAri: 'mock-container-ari-1',
				reacted: false,
			},
			{
				emojiId: '2',
				count: NaN, // Making sure something like this doesn't break the counter
				ari: 'mock-ari-2',
				containerAri: 'mock-container-ari-2',
				reacted: false,
			},
			{
				emojiId: '3',
				count: 10,
				ari: 'mock-ari-3',
				containerAri: 'mock-container-ari-3',
				reacted: false,
			},
		];
		const { container } = render(
			<IntlProvider locale="en">
				<ReactionSummaryButton
					emojiProvider={getTestEmojiResource() as Promise<EmojiProvider>}
					reactions={mockReactions}
					onClick={() => {}}
				/>
			</IntlProvider>,
		);

		await expect(container).toBeAccessible();
	});

	it('renders the top N emojis based on the prop `emojisToShow`', () => {
		renderComponent({ emojisToShow: 4 });

		// this is the main summary button
		const summaryButton = screen.getByTestId(RENDER_SUMMARY_BUTTON_TESTID);
		expect(summaryButton).toBeInTheDocument();

		const { getAllByTestId } = within(summaryButton);
		const emoji = getAllByTestId(RENDER_SUMMARY_EMOJI_TESTID);

		// 4 emojis should display inside of the button since we changed the emojis to show prop to 4
		expect(emoji).toHaveLength(4);
	});

	it('renders top 3 emojis by default', () => {
		renderComponent();

		// this is the main summary button
		const summaryButton = screen.getByTestId(RENDER_SUMMARY_BUTTON_TESTID);
		expect(summaryButton).toBeInTheDocument();

		// 3 emojis should display inside of the button by default
		const { getAllByTestId } = within(summaryButton);
		const emoji = getAllByTestId(RENDER_SUMMARY_EMOJI_TESTID);
		expect(emoji).toHaveLength(3);
	});

	it('renders reactions in descending order by count', () => {
		renderComponent({ emojisToShow: 4 });

		const emojiDivs = screen.getAllByTestId('summary-emoji-display');

		// Get all emoji-ids. They'll be used to verify the correct sorting order
		const renderedEmojiIds = emojiDivs
			.map((div) => {
				const emojiSpan = div.querySelector('span[data-emoji-id]');
				return emojiSpan ? emojiSpan.getAttribute('data-emoji-id') : null;
			})
			.filter((id) => id !== null);

		const expectedEmojiIdsOrder = [...reactions]
			.sort((a, b) => b.count - a.count)
			.map((reaction) => reaction.emojiId);

		// Verify the rendered order of emoji IDs matches the expected order
		renderedEmojiIds.forEach((id, index) => {
			expect(id).toBe(expectedEmojiIdsOrder[index]);
		});
	});

	it('should display the total reaction count', async () => {
		renderComponent();
		const counter = screen.getByText('22');
		expect(counter).toBeInTheDocument();
	});

	it('should display the summary button icon after when summaryButtonIconAfter is passed in', async () => {
		renderComponent({ summaryButtonIconAfter: <div>Summary Button Icon After</div> });
		const summaryButtonIconAfter = screen.getByText('Summary Button Icon After');
		expect(summaryButtonIconAfter).toBeInTheDocument();
	});

	it('should call onClick callback when clicked', async () => {
		const user = userEvent.setup();
		renderComponent();
		const button = screen.getByTestId(RENDER_SUMMARY_BUTTON_TESTID);
		await user.click(button);
		expect(mockOnClick).toHaveBeenCalled();
	});

	it('should have an accessible label', () => {
		renderComponent();
		const button = screen.getByRole('button');
		expect(button).toHaveAccessibleName(/View all user reactions, \d+ reactions?/);
	});

	it('should accurately count reactions without being affected by non number values', async () => {
		const mockReactions: ReactionSummary[] = [
			{
				emojiId: '1',
				count: 5,
				ari: 'mock-ari-1',
				containerAri: 'mock-container-ari-1',
				reacted: false,
			},
			{
				emojiId: '2',
				count: NaN, // Making sure something like this doesn't break the counter
				ari: 'mock-ari-2',
				containerAri: 'mock-container-ari-2',
				reacted: false,
			},
			{
				emojiId: '3',
				count: 10,
				ari: 'mock-ari-3',
				containerAri: 'mock-container-ari-3',
				reacted: false,
			},
		];
		render(
			<IntlProvider locale="en">
				<ReactionSummaryButton
					emojiProvider={getTestEmojiResource() as Promise<EmojiProvider>}
					reactions={mockReactions}
					onClick={() => {}}
				/>
			</IntlProvider>,
		);

		const counter = await screen.findByTestId(RENDER_COUNTER_TESTID);
		expect(counter).toHaveTextContent('15');
	});

	it('should have an opaque background if showOpaqueBackground is true', () => {
		renderComponent({ showOpaqueBackground: true });
		const button = screen.getByRole('button');
		expect(button).toHaveCompiledCss('background-color', 'var(--ds-surface,#fff)');
	});

	it('should render summary button with height of 24px', async () => {
		renderComponent();
		const summaryButton = await screen.findByTestId(RENDER_SUMMARY_BUTTON_TESTID);
		expect(summaryButton).toHaveCompiledCss('height', '24px');
	});

	it('should render the particle effect when summaryViewParticleEffectEmojiId is passed in', async () => {
		renderComponent({ summaryViewParticleEffectEmojiId: { id: '1f44f', shortName: '1f44f' } });
		const particleEffect = await screen.findByText('ReactionParticleEffect');
		expect(particleEffect).toBeInTheDocument();
	});

	it('should not render the particle effect when summaryViewParticleEffectEmojiId is not passed in', async () => {
		renderComponent();
		await screen.findByTestId(RENDER_SUMMARY_BUTTON_TESTID);
		expect(screen.queryByText('ReactionParticleEffect')).not.toBeInTheDocument();
	});

	describe('aria-expanded', () => {
		it('should set aria-expanded="false" on summary button when popup is closed', () => {
			renderComponent({ isOpen: false });
			const button = screen.getByTestId(RENDER_SUMMARY_BUTTON_TESTID);
			expect(button).toHaveAttribute('aria-expanded', 'false');
		});

		it('should set aria-expanded="true" on summary button when popup is open', () => {
			renderComponent({ isOpen: true });
			const button = screen.getByTestId(RENDER_SUMMARY_BUTTON_TESTID);
			expect(button).toHaveAttribute('aria-expanded', 'true');
		});
	});

	it('requests optimistic images only for the emojis shown in the summary', () => {
		const getOptimisticImageURL = jest.fn().mockReturnValue('/optimistic-reaction.png');

		renderComponent({ emojisToShow: 2, summaryGetOptimisticImageURL: getOptimisticImageURL });

		expect(getOptimisticImageURL.mock.calls).toEqual([
			// @ts-expect-error - TS2532 - Object is possibly undefined.
			[reactions[3].emojiId],
			// @ts-expect-error - TS2532 - Object is possibly undefined.
			[reactions[0].emojiId],
		]);
	});

	it('keeps the summary button labelled when there are no reactions', () => {
		renderComponent({ reactions: [] });

		expect(screen.getByRole('button', { name: /0 reactions/i })).toBeInTheDocument();
		expect(screen.queryByTestId(RENDER_SUMMARY_EMOJI_TESTID)).not.toBeInTheDocument();
	});
});
