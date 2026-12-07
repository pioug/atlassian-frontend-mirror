import React from 'react';

import { renderHook } from '@testing-library/react';

import type { EmojiProvider } from '../../../api/EmojiResource';
import { EmojiCommonProvider } from '../../../context/EmojiCommonProvider';
import { EmojiContext, type EmojiContextType } from '../../../context/EmojiContext';
import { EmojiContextProvider } from '../../../context/EmojiContextProvider';
import { useEmojiContext } from '../../../hooks/useEmojiContext';

const createEmojiProvider = (): EmojiProvider =>
	({
		fetchEmojiProvider: jest.fn().mockResolvedValue(undefined),
	}) as unknown as EmojiProvider;

describe('useEmojiContext', () => {
	it('should return null when used outside of any emoji context provider', () => {
		const { result } = renderHook(() => useEmojiContext());

		expect(result.current).toBeNull();
	});

	it('should not throw when used outside of any emoji context provider', () => {
		expect(() => renderHook(() => useEmojiContext())).not.toThrow();
	});

	it('should return null when the nearest provider supplies a null value', () => {
		const { result } = renderHook(() => useEmojiContext(), {
			wrapper: ({ children }: React.PropsWithChildren<{}>) => (
				<EmojiContext.Provider value={null}>{children}</EmojiContext.Provider>
			),
		});

		expect(result.current).toBeNull();
	});

	it('should return the exact context value supplied by EmojiContext.Provider', () => {
		const contextValue: EmojiContextType = { emoji: { emojiProvider: createEmojiProvider() } };

		const { result } = renderHook(() => useEmojiContext(), {
			wrapper: ({ children }: React.PropsWithChildren<{}>) => (
				<EmojiContext.Provider value={contextValue}>{children}</EmojiContext.Provider>
			),
		});

		expect(result.current).toBe(contextValue);
	});

	it('should return the context value supplied through EmojiContextProvider', () => {
		const contextValue: EmojiContextType = { emoji: { emojiProvider: createEmojiProvider() } };

		const { result } = renderHook(() => useEmojiContext(), {
			wrapper: ({ children }: React.PropsWithChildren<{}>) => (
				<EmojiContextProvider emojiContextValue={contextValue}>{children}</EmojiContextProvider>
			),
		});

		expect(result.current).toBe(contextValue);
	});

	it('should expose the emoji provider and credit status callback given to EmojiCommonProvider', () => {
		const emojiProvider = createEmojiProvider();
		const getAICreditStatus = jest.fn();

		const { result } = renderHook(() => useEmojiContext(), {
			wrapper: ({ children }: React.PropsWithChildren<{}>) => (
				<EmojiCommonProvider emojiProvider={emojiProvider} getAICreditStatus={getAICreditStatus}>
					{children}
				</EmojiCommonProvider>
			),
		});

		expect(result.current?.emoji.emojiProvider).toBe(emojiProvider);
		expect(result.current?.emoji.getAICreditStatus).toBe(getAICreditStatus);
	});

	it('should return null under an EmojiCommonProvider that has no emoji provider', () => {
		const { result } = renderHook(() => useEmojiContext(), {
			wrapper: ({ children }: React.PropsWithChildren<{}>) => (
				<EmojiCommonProvider>{children}</EmojiCommonProvider>
			),
		});

		expect(result.current).toBeNull();
	});

	it('should return the value of the nearest provider when providers are nested', () => {
		const outer: EmojiContextType = { emoji: { emojiProvider: createEmojiProvider() } };
		const inner: EmojiContextType = { emoji: { emojiProvider: createEmojiProvider() } };

		const { result } = renderHook(() => useEmojiContext(), {
			wrapper: ({ children }: React.PropsWithChildren<{}>) => (
				<EmojiContext.Provider value={outer}>
					<EmojiContext.Provider value={inner}>{children}</EmojiContext.Provider>
				</EmojiContext.Provider>
			),
		});

		expect(result.current).toBe(inner);
	});

	it('should return the new value when the provided context value changes', () => {
		const first: EmojiContextType = { emoji: { emojiProvider: createEmojiProvider() } };
		const second: EmojiContextType = { emoji: { emojiProvider: createEmojiProvider() } };
		let current: EmojiContextType = first;

		const { result, rerender } = renderHook(() => useEmojiContext(), {
			wrapper: ({ children }: React.PropsWithChildren<{}>) => (
				<EmojiContext.Provider value={current}>{children}</EmojiContext.Provider>
			),
		});
		expect(result.current).toBe(first);

		current = second;
		rerender();
		expect(result.current).toBe(second);

		current = null;
		rerender();
		expect(result.current).toBeNull();
	});
});
