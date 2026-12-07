import React from 'react';

import { renderHook } from '@testing-library/react';
import { act, waitFor } from '@testing-library/react';

import { getEmojiResource } from '@atlaskit/util-data-test/get-emoji-resource';

import type { EmojiResource } from '../api/EmojiResource';
import { EmojiCommonProvider } from '../context/EmojiCommonProvider';
import { EmojiContext, type EmojiContextType } from '../context/EmojiContext';
import type { EmojiProvider } from '../resource';
import { useEmoji } from './useEmoji';

describe('useEmoji', () => {
	const ContextWrapper = ({
		children,
		emojiProvider,
	}: React.PropsWithChildren<{
		children?: React.ReactNode;
		emojiProvider: EmojiResource;
	}>) => <EmojiCommonProvider emojiProvider={emojiProvider}>{children}</EmojiCommonProvider>;

	const renderHookWithProvider = async (uploadSupported = false) => {
		const emojiProvider = await getEmojiResource({ uploadSupported });

		const WrapperWithProvider = ({ children }: { children: React.ReactNode }) => (
			<ContextWrapper emojiProvider={emojiProvider}>{children}</ContextWrapper>
		);

		return renderHook(() => useEmoji(), {
			wrapper: WrapperWithProvider,
		});
	};

	describe('throws', () => {
		test('when using hook without emoji context', () => {
			expect(() => renderHook(() => useEmoji())).toThrow(
				'useEmoji must be used within EmojiContext',
			);
		});
	});

	test('gives access to provider', async () => {
		const { result } = await renderHookWithProvider();
		expect(result.current.emojiProvider).not.toBeNull();
		expect(result.current.isUploadSupported).toBe(false);
	});

	test('sets upload to false when not enabled', async () => {
		const { result } = await renderHookWithProvider(false);
		expect(result.current.emojiProvider).not.toBeNull();
		expect(result.current.isUploadSupported).toBe(false);
	});

	test('sets upload to true when enabled', async () => {
		const { result } = await renderHookWithProvider(true);
		await act(async () => {
			expect(result.current.emojiProvider).not.toBeNull();
		});
		await waitFor(() => expect(result.current.isUploadSupported).toBe(true));
	});
});

describe('useEmoji upload support detection', () => {
	const createProvider = (overrides: Record<string, unknown> = {}): EmojiProvider =>
		({ findByShortName: jest.fn(), ...overrides }) as unknown as EmojiProvider;

	const createUploadingProvider = (
		isUploadSupported: () => Promise<boolean>,
		overrides: Record<string, unknown> = {},
	): EmojiProvider =>
		createProvider({
			isUploadSupported: jest.fn(isUploadSupported),
			uploadCustomEmoji: jest.fn(),
			prepareForUpload: jest.fn(),
			...overrides,
		});

	const flushPromises = () =>
		act(async () => {
			await Promise.resolve();
		});

	const uploadCheck = (emojiProvider: EmojiProvider): jest.Mock =>
		(emojiProvider as unknown as { isUploadSupported: jest.Mock }).isUploadSupported;

	const renderWithContext = (initialProvider: EmojiProvider | null) => {
		let contextValue: EmojiContextType = initialProvider
			? { emoji: { emojiProvider: initialProvider } }
			: null;
		const Wrapper = ({ children }: { children: React.ReactNode }) => (
			<EmojiContext.Provider value={contextValue}>{children}</EmojiContext.Provider>
		);
		const hook = renderHook(() => useEmoji(), { wrapper: Wrapper });
		return {
			...hook,
			rerenderWithProvider: (emojiProvider: EmojiProvider) => {
				contextValue = { emoji: { emojiProvider } };
				hook.rerender();
			},
		};
	};

	test('throws when the nearest emoji context has a null value', () => {
		const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});

		expect(() => renderWithContext(null)).toThrow('useEmoji must be used within EmojiContext');

		consoleError.mockRestore();
	});

	test('returns the exact emoji provider instance from the context', async () => {
		const emojiProvider = createUploadingProvider(() => Promise.resolve(true));

		const { result } = renderWithContext(emojiProvider);

		expect(result.current.emojiProvider).toBe(emojiProvider);
		await waitFor(() => expect(result.current.isUploadSupported).toBe(true));
		expect(result.current.emojiProvider).toBe(emojiProvider);
	});

	test('reports upload as unsupported until the provider has answered', async () => {
		let resolveSupported: (supported: boolean) => void = () => {};
		const emojiProvider = createUploadingProvider(
			() => new Promise<boolean>((resolve) => (resolveSupported = resolve)),
		);

		const { result } = renderWithContext(emojiProvider);
		expect(result.current.isUploadSupported).toBe(false);

		await act(async () => {
			resolveSupported(true);
		});

		expect(result.current.isUploadSupported).toBe(true);
	});

	test('reports upload as unsupported when the provider answers false', async () => {
		const emojiProvider = createUploadingProvider(() => Promise.resolve(false));

		const { result } = renderWithContext(emojiProvider);
		await flushPromises();

		expect(uploadCheck(emojiProvider)).toHaveBeenCalledTimes(1);
		expect(result.current.isUploadSupported).toBe(false);
	});

	test('reports upload as unsupported for a provider without any upload methods', async () => {
		const emojiProvider = createProvider();

		const { result } = renderWithContext(emojiProvider);
		await flushPromises();

		expect(result.current.emojiProvider).toBe(emojiProvider);
		expect(result.current.isUploadSupported).toBe(false);
	});

	test.each(['uploadCustomEmoji', 'prepareForUpload'])(
		'does not ask whether upload is supported when the provider has no %s method',
		async (missingMethod) => {
			const emojiProvider = createUploadingProvider(() => Promise.resolve(true), {
				[missingMethod]: undefined,
			});

			const { result } = renderWithContext(emojiProvider);
			await flushPromises();

			expect(uploadCheck(emojiProvider)).not.toHaveBeenCalled();
			expect(result.current.isUploadSupported).toBe(false);
		},
	);

	test('reports upload as unsupported when the upload support check rejects', async () => {
		const emojiProvider = createUploadingProvider(() => Promise.reject(new Error('no token')));

		const { result } = renderWithContext(emojiProvider);
		await flushPromises();

		expect(uploadCheck(emojiProvider)).toHaveBeenCalledTimes(1);
		expect(result.current.isUploadSupported).toBe(false);
	});

	test('only checks upload support once while the provider stays the same', async () => {
		const emojiProvider = createUploadingProvider(() => Promise.resolve(true));

		const { result, rerender } = renderWithContext(emojiProvider);
		await waitFor(() => expect(result.current.isUploadSupported).toBe(true));
		rerender();
		rerender();
		await flushPromises();

		expect(uploadCheck(emojiProvider)).toHaveBeenCalledTimes(1);
		expect(result.current.isUploadSupported).toBe(true);
	});

	test('checks upload support again when the provider changes', async () => {
		const unsupported = createUploadingProvider(() => Promise.resolve(false));
		const supported = createUploadingProvider(() => Promise.resolve(true));

		const { result, rerenderWithProvider } = renderWithContext(unsupported);
		await flushPromises();
		expect(result.current.isUploadSupported).toBe(false);

		rerenderWithProvider(supported);

		expect(result.current.emojiProvider).toBe(supported);
		await waitFor(() => expect(result.current.isUploadSupported).toBe(true));
		expect(uploadCheck(unsupported)).toHaveBeenCalledTimes(1);
		expect(uploadCheck(supported)).toHaveBeenCalledTimes(1);
	});

	test('updates to unsupported when the provider changes to one that answers false', async () => {
		const supported = createUploadingProvider(() => Promise.resolve(true));
		const unsupported = createUploadingProvider(() => Promise.resolve(false));

		const { result, rerenderWithProvider } = renderWithContext(supported);
		await waitFor(() => expect(result.current.isUploadSupported).toBe(true));

		rerenderWithProvider(unsupported);

		await waitFor(() => expect(result.current.isUploadSupported).toBe(false));
	});

	test('does not report errors when unmounted before the upload support check resolves', async () => {
		const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
		let resolveSupported: (supported: boolean) => void = () => {};
		const emojiProvider = createUploadingProvider(
			() => new Promise<boolean>((resolve) => (resolveSupported = resolve)),
		);

		const { result, unmount } = renderWithContext(emojiProvider);
		unmount();
		await act(async () => {
			resolveSupported(true);
		});

		expect(result.current.isUploadSupported).toBe(false);
		expect(consoleError).not.toHaveBeenCalled();

		consoleError.mockRestore();
	});
});
