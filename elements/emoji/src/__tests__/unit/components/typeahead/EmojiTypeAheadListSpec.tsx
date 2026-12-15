import React, { createRef } from 'react';

import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import EmojiTypeAheadList from '../../../../components/typeahead/EmojiTypeAheadList';
import { renderWithIntl } from '../../_testing-library';
import { teamWaveEmoji } from '../_component-test-data';

const secondEmoji = {
	...teamWaveEmoji,
	id: 'team-smile',
	shortName: ':team-smile:',
	name: 'Team smile',
};

describe('EmojiTypeAheadList', () => {
	it('wraps selection in both directions and chooses the current emoji', () => {
		const ref = createRef<EmojiTypeAheadList>();
		const onEmojiSelected = jest.fn();
		renderWithIntl(
			<EmojiTypeAheadList
				ref={ref}
				emojis={[teamWaveEmoji, secondEmoji]}
				onEmojiSelected={onEmojiSelected}
			/>,
		);

		act(() => ref.current!.selectPrevious());
		ref.current!.chooseCurrentSelection();
		expect(onEmojiSelected).toHaveBeenLastCalledWith(
			expect.objectContaining({ id: 'team-smile' }),
			secondEmoji,
		);

		act(() => ref.current!.selectNext());
		ref.current!.chooseCurrentSelection();
		expect(onEmojiSelected).toHaveBeenLastCalledWith(
			expect.objectContaining({ id: 'team-wave' }),
			teamWaveEmoji,
		);
	});

	it('preserves selection when results reorder and falls back to the first remaining item', () => {
		const ref = createRef<EmojiTypeAheadList>();
		const onEmojiSelected = jest.fn();
		const { rerender } = renderWithIntl(
			<EmojiTypeAheadList
				ref={ref}
				emojis={[teamWaveEmoji, secondEmoji]}
				onEmojiSelected={onEmojiSelected}
			/>,
		);
		act(() => ref.current!.selectNext());

		rerender(
			<EmojiTypeAheadList
				ref={ref}
				emojis={[secondEmoji, teamWaveEmoji]}
				onEmojiSelected={onEmojiSelected}
			/>,
		);
		ref.current!.chooseCurrentSelection();
		expect(onEmojiSelected).toHaveBeenLastCalledWith(
			expect.objectContaining({ id: 'team-smile' }),
			secondEmoji,
		);

		rerender(
			<EmojiTypeAheadList ref={ref} emojis={[teamWaveEmoji]} onEmojiSelected={onEmojiSelected} />,
		);
		ref.current!.chooseCurrentSelection();
		expect(onEmojiSelected).toHaveBeenLastCalledWith(
			expect.objectContaining({ id: 'team-wave' }),
			teamWaveEmoji,
		);
	});

	it('keeps the current selection when a mouse event repeats the last pointer position', async () => {
		const user = userEvent.setup();
		const ref = createRef<EmojiTypeAheadList>();
		const onEmojiSelected = jest.fn();
		renderWithIntl(
			<EmojiTypeAheadList
				ref={ref}
				emojis={[teamWaveEmoji, secondEmoji]}
				onEmojiSelected={onEmojiSelected}
			/>,
		);

		const wave = screen.getByText('Team wave');
		const smile = screen.getByText('Team smile');
		await user.pointer({ target: wave, coords: { x: 20, y: 20 } });
		await user.pointer({ target: smile, coords: { x: 20, y: 20 } });
		ref.current!.chooseCurrentSelection();

		expect(onEmojiSelected).toHaveBeenLastCalledWith(
			expect.objectContaining({ id: teamWaveEmoji.id }),
			teamWaveEmoji,
		);

		await user.pointer({ target: smile, coords: { x: 21, y: 21 } });
		ref.current!.chooseCurrentSelection();

		expect(onEmojiSelected).toHaveBeenLastCalledWith(
			expect.objectContaining({ id: secondEmoji.id }),
			secondEmoji,
		);
	});

	it('replaces results with a spinner while searching', async () => {
		const { container, rerender } = renderWithIntl(
			<EmojiTypeAheadList emojis={[teamWaveEmoji]} loading />,
		);

		expect(screen.getByTestId('spinner-wrapper')).toBeVisible();
		expect(screen.queryByText('Team wave')).toBeNull();
		await expect(container).toBeAccessible();

		rerender(<EmojiTypeAheadList emojis={[teamWaveEmoji]} />);

		expect(screen.getByText('Team wave')).toBeVisible();
		expect(screen.queryByTestId('spinner-wrapper')).toBeNull();
		await expect(container).toBeAccessible();
	});
});
