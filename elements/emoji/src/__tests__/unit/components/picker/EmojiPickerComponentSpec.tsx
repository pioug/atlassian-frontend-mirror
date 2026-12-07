import React from 'react';

import { fireEvent, screen } from '@testing-library/react';

import EmojiPickerComponent from '../../../../components/picker/EmojiPickerComponent';
import { EmojiCommonProvider } from '../../../../context/EmojiCommonProvider';
import { getEmojiResourcePromise } from '../../_test-data';
import { renderWithIntl } from '../../_testing-library';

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
});
