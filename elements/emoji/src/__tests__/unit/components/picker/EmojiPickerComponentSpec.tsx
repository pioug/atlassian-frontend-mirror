import React from 'react';

import { fireEvent, screen } from '@testing-library/react';

import EmojiRepository from '../../../../api/EmojiRepository';
import EmojiPickerComponent from '../../../../components/picker/EmojiPickerComponent';
import { EmojiCommonProvider } from '../../../../context/EmojiCommonProvider';
import { getEmojiResourcePromise, getEmojiResourcePromiseFromRepository } from '../../_test-data';
import { renderWithIntl } from '../../_testing-library';
import { teamWaveEmoji } from '../_component-test-data';

describe('EmojiPickerComponent', () => {
	it('exposes the dialog ref and lets Escape reach its host while containing other keys', async () => {
		const emojiProvider = await getEmojiResourcePromise();
		const onPickerRef = jest.fn();
		const onParentKeyDown = jest.fn();
		const { unmount } = renderWithIntl(
			<div onKeyDown={onParentKeyDown}>
				<EmojiCommonProvider emojiProvider={emojiProvider}>
					<EmojiPickerComponent hideToneSelector onPickerRef={onPickerRef} />
				</EmojiCommonProvider>
			</div>,
		);

		const dialog = screen.getByRole('dialog', { name: /emoji/i });
		const search = await screen.findByRole('searchbox');
		expect(await screen.findAllByRole('listitem')).not.toHaveLength(0);
		expect(onPickerRef).toHaveBeenCalledWith(dialog);
		expect(dialog).toContainElement(search);

		expect(fireEvent.keyDown(search, { key: 'Enter' })).toBe(false);
		expect(fireEvent.keyDown(search, { key: 'a' })).toBe(true);
		expect(onParentKeyDown).not.toHaveBeenCalled();
		expect(fireEvent.keyDown(search, { key: 'Escape' })).toBe(true);
		expect(onParentKeyDown).toHaveBeenCalledWith(expect.objectContaining({ key: 'Escape' }));

		unmount();
		expect(onPickerRef).toHaveBeenLastCalledWith(null);
	});

	it('renders standard categories when the provider has no dynamic category lookup', async () => {
		const emojiProvider = await getEmojiResourcePromise();
		Object.defineProperty(emojiProvider, 'calculateDynamicCategories', { value: undefined });
		renderWithIntl(
			<EmojiCommonProvider emojiProvider={emojiProvider}>
				<EmojiPickerComponent hideToneSelector />
			</EmojiCommonProvider>,
		);

		expect(await screen.findByTestId('category-selector-PEOPLE')).toBeInTheDocument();
		expect(await screen.findAllByRole('listitem')).not.toHaveLength(0);
		expect(screen.queryByTestId('category-selector-CUSTOM')).not.toBeInTheDocument();
	});

	it('groups visible provider usage results under Frequent without changing the source emoji', async () => {
		const emojiProvider = await getEmojiResourcePromiseFromRepository(new EmojiRepository([]));
		const visible = { ...teamWaveEmoji };
		const hidden = {
			...teamWaveEmoji,
			id: 'hidden-usage',
			name: 'Hidden usage emoji',
			shortName: ':hidden-usage:',
			metadata: { tags: ['hidden'] },
		};
		const getFrequentlyUsed = jest
			.spyOn(emojiProvider, 'getFrequentlyUsed')
			.mockResolvedValue([visible, hidden]);

		renderWithIntl(
			<EmojiCommonProvider emojiProvider={emojiProvider}>
				<EmojiPickerComponent hideToneSelector />
			</EmojiCommonProvider>,
		);

		expect(await screen.findByRole('heading', { name: 'Frequent' })).toBeInTheDocument();
		expect(
			screen.getByRole('button', { name: 'Change emoji, currently Team wave' }),
		).toBeInTheDocument();
		expect(
			screen.queryByRole('button', { name: 'Change emoji, currently Hidden usage emoji' }),
		).not.toBeInTheDocument();
		expect(visible.category).toBe(teamWaveEmoji.category);
		getFrequentlyUsed.mockRestore();
	});
});
