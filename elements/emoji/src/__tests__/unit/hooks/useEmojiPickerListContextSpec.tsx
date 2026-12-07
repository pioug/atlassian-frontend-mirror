import React from 'react';

import { act, renderHook } from '@testing-library/react';

import {
	EmojiPickerListContext,
	EmojiPickerListContextProvider,
} from '../../../context/EmojiPickerListContext';
import { useEmojiPickerListContext } from '../../../hooks/useEmojiPickerListContext';

describe('useEmojiPickerListContext', () => {
	describe('without a provider', () => {
		it('should return a focus on the first row and column', () => {
			const { result } = renderHook(() => useEmojiPickerListContext());

			expect(result.current.currentEmojisFocus).toEqual({ rowIndex: 0, columnIndex: 0 });
		});

		it('should return a setEmojisFocus that does nothing', () => {
			const { result } = renderHook(() => useEmojiPickerListContext());

			expect(() => {
				act(() => {
					result.current.setEmojisFocus({ rowIndex: 3, columnIndex: 4 });
				});
			}).not.toThrow();
			expect(result.current.currentEmojisFocus).toEqual({ rowIndex: 0, columnIndex: 0 });
		});
	});

	describe('within an EmojiPickerListContextProvider', () => {
		const renderWithProvider = (initialEmojisFocus = { rowIndex: 2, columnIndex: 5 }) =>
			renderHook(() => useEmojiPickerListContext(), {
				wrapper: ({ children }: React.PropsWithChildren<{}>) => (
					<EmojiPickerListContextProvider initialEmojisFocus={initialEmojisFocus}>
						{children}
					</EmojiPickerListContextProvider>
				),
			});

		it('should return the initial focus given to the provider', () => {
			const { result } = renderWithProvider({ rowIndex: 2, columnIndex: 5 });

			expect(result.current.currentEmojisFocus).toEqual({ rowIndex: 2, columnIndex: 5 });
		});

		it('should update the current focus when setEmojisFocus is called', () => {
			const { result } = renderWithProvider();

			act(() => {
				result.current.setEmojisFocus({ rowIndex: 7, columnIndex: 1 });
			});

			expect(result.current.currentEmojisFocus).toEqual({ rowIndex: 7, columnIndex: 1 });
		});

		it('should keep the latest focus after several updates', () => {
			const { result } = renderWithProvider();

			act(() => {
				result.current.setEmojisFocus({ rowIndex: 1, columnIndex: 1 });
			});
			act(() => {
				result.current.setEmojisFocus({ rowIndex: 0, columnIndex: 0 });
			});
			act(() => {
				result.current.setEmojisFocus({ rowIndex: 9, columnIndex: 3 });
			});

			expect(result.current.currentEmojisFocus).toEqual({ rowIndex: 9, columnIndex: 3 });
		});

		it('should keep the current focus across re-renders', () => {
			const { result, rerender } = renderWithProvider();

			act(() => {
				result.current.setEmojisFocus({ rowIndex: 4, columnIndex: 4 });
			});
			rerender();

			expect(result.current.currentEmojisFocus).toEqual({ rowIndex: 4, columnIndex: 4 });
		});
	});

	it('should return the exact value supplied by EmojiPickerListContext.Provider', () => {
		const value = {
			currentEmojisFocus: { rowIndex: 6, columnIndex: 2 },
			setEmojisFocus: jest.fn(),
		};

		const { result } = renderHook(() => useEmojiPickerListContext(), {
			wrapper: ({ children }: React.PropsWithChildren<{}>) => (
				<EmojiPickerListContext.Provider value={value}>{children}</EmojiPickerListContext.Provider>
			),
		});

		expect(result.current).toBe(value);

		result.current.setEmojisFocus({ rowIndex: 1, columnIndex: 0 });
		expect(value.setEmojisFocus).toHaveBeenCalledWith({ rowIndex: 1, columnIndex: 0 });
	});

	it('should use the nearest provider when providers are nested', () => {
		const { result } = renderHook(() => useEmojiPickerListContext(), {
			wrapper: ({ children }: React.PropsWithChildren<{}>) => (
				<EmojiPickerListContextProvider initialEmojisFocus={{ rowIndex: 1, columnIndex: 1 }}>
					<EmojiPickerListContextProvider initialEmojisFocus={{ rowIndex: 8, columnIndex: 8 }}>
						{children}
					</EmojiPickerListContextProvider>
				</EmojiPickerListContextProvider>
			),
		});

		expect(result.current.currentEmojisFocus).toEqual({ rowIndex: 8, columnIndex: 8 });
	});
});
