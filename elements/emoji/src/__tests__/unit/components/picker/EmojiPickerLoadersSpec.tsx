import React from 'react';

import { screen, waitFor } from '@testing-library/react';

import EmojiPickerComponent from '../../../../components/picker/EmojiPickerComponent';
import { EmojiPickerInternal } from '../../../../components/picker/EmojiPickerInternal';
import { emojiPickerLoader } from '../../../../components/picker/emojiPickerLoader';
import { emojiPickerModuleLoader } from '../../../../components/picker/emojiPickerModuleLoader';
import { preloadEmojiPicker } from '../../../../components/picker/preloadEmojiPicker';
import type { EmojiProvider } from '../../../../types';
import { renderWithIntl } from '../../_testing-library';

describe('emojiPickerModuleLoader', () => {
	it('loads the module containing the picker implementation', async () => {
		await expect(emojiPickerModuleLoader()).resolves.toHaveProperty(
			'default',
			EmojiPickerComponent,
		);
	});
});

describe('emojiPickerLoader', () => {
	it('resolves directly to the picker implementation', async () => {
		await expect(emojiPickerLoader()).resolves.toBe(EmojiPickerComponent);
	});
});

describe('preloadEmojiPicker', () => {
	it('stores the loaded implementation for subsequent picker mounts', async () => {
		const original = EmojiPickerInternal.AsyncLoadedComponent;
		try {
			EmojiPickerInternal.AsyncLoadedComponent = undefined;
			preloadEmojiPicker();

			await waitFor(() =>
				expect(EmojiPickerInternal.AsyncLoadedComponent).toBe(EmojiPickerComponent),
			);
		} finally {
			EmojiPickerInternal.AsyncLoadedComponent = original;
		}
	});
});

describe('EmojiPickerInternal', () => {
	it('exposes its loading element while the provider is pending', () => {
		const onPickerRef = jest.fn();
		renderWithIntl(
			<EmojiPickerInternal
				emojiProvider={new Promise<EmojiProvider>(() => {})}
				onPickerRef={onPickerRef}
			/>,
		);

		const spinner = screen.getByTestId('spinner-wrapper');
		expect(onPickerRef.mock.calls[0][0]).toContainElement(spinner);
		expect(screen.queryByRole('dialog')).toBeNull();
	});
});
