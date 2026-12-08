import React, { useContext } from 'react';

import { act, render, renderHook, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import {
	EmojiPickerListContext,
	EmojiPickerListContextProvider,
} from '../../../../context/EmojiPickerListContext';
import { useEmojiPickerListContext } from '../../../../hooks/useEmojiPickerListContext';

const FocusDisplay = ({ label = 'focus' }: { label?: string }) => {
	const { currentEmojisFocus } = useContext(EmojiPickerListContext);
	return (
		<p>
			{label}: row {currentEmojisFocus.rowIndex}, column {currentEmojisFocus.columnIndex}
		</p>
	);
};

const FocusButton = ({ rowIndex, columnIndex }: { columnIndex: number; rowIndex: number }) => {
	const { setEmojisFocus } = useContext(EmojiPickerListContext);
	return (
		<button type="button" onClick={() => setEmojisFocus({ rowIndex, columnIndex })}>
			focus {rowIndex},{columnIndex}
		</button>
	);
};

// eslint-disable-next-line @atlassian/a11y/require-jest-coverage
describe('EmojiPickerListContext', () => {
	describe('default value (no provider)', () => {
		it('should focus the first row and column', () => {
			render(<FocusDisplay />);

			expect(screen.getByText('focus: row 0, column 0')).toBeInTheDocument();
		});

		it('should ignore attempts to set the focus', async () => {
			render(
				<>
					<FocusDisplay />
					<FocusButton rowIndex={3} columnIndex={2} />
				</>,
			);

			await userEvent.click(screen.getByRole('button', { name: 'focus 3,2' }));

			expect(screen.getByText('focus: row 0, column 0')).toBeInTheDocument();
		});

		it('should return undefined from the default setEmojisFocus', () => {
			let setEmojisFocus:
				| ((indexes: { columnIndex: number; rowIndex: number }) => void)
				| undefined;
			const Capture = () => {
				setEmojisFocus = useContext(EmojiPickerListContext).setEmojisFocus;
				return null;
			};
			render(<Capture />);

			expect(setEmojisFocus?.({ rowIndex: 1, columnIndex: 1 })).toBeUndefined();
		});
	});

	describe('EmojiPickerListContextProvider', () => {
		it('should render its children', () => {
			render(
				<EmojiPickerListContextProvider initialEmojisFocus={{ rowIndex: 0, columnIndex: 0 }}>
					<p>first child</p>
					<p>second child</p>
				</EmojiPickerListContextProvider>,
			);

			expect(screen.getByText('first child')).toBeInTheDocument();
			expect(screen.getByText('second child')).toBeInTheDocument();
		});

		it('should render nothing without children', () => {
			const { container } = render(
				<EmojiPickerListContextProvider initialEmojisFocus={{ rowIndex: 0, columnIndex: 0 }} />,
			);

			expect(container).toBeEmptyDOMElement();
		});

		it('should provide the initial focus to consumers', () => {
			render(
				<EmojiPickerListContextProvider initialEmojisFocus={{ rowIndex: 4, columnIndex: 6 }}>
					<FocusDisplay />
				</EmojiPickerListContextProvider>,
			);

			expect(screen.getByText('focus: row 4, column 6')).toBeInTheDocument();
		});

		it('should provide the exact initial focus object as the current focus', () => {
			const initialEmojisFocus = { rowIndex: 1, columnIndex: 2 };
			let captured: unknown;
			const Capture = () => {
				captured = useContext(EmojiPickerListContext).currentEmojisFocus;
				return null;
			};

			render(
				<EmojiPickerListContextProvider initialEmojisFocus={initialEmojisFocus}>
					<Capture />
				</EmojiPickerListContextProvider>,
			);

			expect(captured).toBe(initialEmojisFocus);
		});

		it('should update every consumer when a consumer sets the focus', async () => {
			render(
				<EmojiPickerListContextProvider initialEmojisFocus={{ rowIndex: 0, columnIndex: 0 }}>
					<FocusDisplay label="first" />
					<div>
						<FocusDisplay label="second" />
					</div>
					<FocusButton rowIndex={5} columnIndex={7} />
				</EmojiPickerListContextProvider>,
			);

			await userEvent.click(screen.getByRole('button', { name: 'focus 5,7' }));

			expect(screen.getByText('first: row 5, column 7')).toBeInTheDocument();
			expect(screen.getByText('second: row 5, column 7')).toBeInTheDocument();
		});

		it('should reflect the most recent focus after several changes', async () => {
			render(
				<EmojiPickerListContextProvider initialEmojisFocus={{ rowIndex: 0, columnIndex: 0 }}>
					<FocusDisplay />
					<FocusButton rowIndex={1} columnIndex={1} />
					<FocusButton rowIndex={2} columnIndex={3} />
				</EmojiPickerListContextProvider>,
			);

			await userEvent.click(screen.getByRole('button', { name: 'focus 1,1' }));
			expect(screen.getByText('focus: row 1, column 1')).toBeInTheDocument();

			await userEvent.click(screen.getByRole('button', { name: 'focus 2,3' }));
			expect(screen.getByText('focus: row 2, column 3')).toBeInTheDocument();

			await userEvent.click(screen.getByRole('button', { name: 'focus 1,1' }));
			expect(screen.getByText('focus: row 1, column 1')).toBeInTheDocument();
		});

		it('should allow the focus to be set from outside of a render via the provided setter', () => {
			let setEmojisFocus: (indexes: { columnIndex: number; rowIndex: number }) => void = () => {};
			const Capture = () => {
				setEmojisFocus = useContext(EmojiPickerListContext).setEmojisFocus;
				return null;
			};
			render(
				<EmojiPickerListContextProvider initialEmojisFocus={{ rowIndex: 0, columnIndex: 0 }}>
					<Capture />
					<FocusDisplay />
				</EmojiPickerListContextProvider>,
			);

			act(() => {
				setEmojisFocus({ rowIndex: 9, columnIndex: 8 });
			});

			expect(screen.getByText('focus: row 9, column 8')).toBeInTheDocument();
		});

		it('should only use initialEmojisFocus for the initial state', () => {
			const { rerender } = render(
				<EmojiPickerListContextProvider initialEmojisFocus={{ rowIndex: 1, columnIndex: 1 }}>
					<FocusDisplay />
				</EmojiPickerListContextProvider>,
			);

			rerender(
				<EmojiPickerListContextProvider initialEmojisFocus={{ rowIndex: 6, columnIndex: 6 }}>
					<FocusDisplay />
				</EmojiPickerListContextProvider>,
			);

			expect(screen.getByText('focus: row 1, column 1')).toBeInTheDocument();
		});

		it('should keep a focus set by a consumer when the provider re-renders', async () => {
			const tree = (
				<EmojiPickerListContextProvider initialEmojisFocus={{ rowIndex: 0, columnIndex: 0 }}>
					<FocusDisplay />
					<FocusButton rowIndex={3} columnIndex={3} />
				</EmojiPickerListContextProvider>
			);
			const { rerender } = render(tree);

			await userEvent.click(screen.getByRole('button', { name: 'focus 3,3' }));
			rerender(tree);

			expect(screen.getByText('focus: row 3, column 3')).toBeInTheDocument();
		});

		it('should start from the initial focus again when remounted', async () => {
			const tree = (
				<EmojiPickerListContextProvider initialEmojisFocus={{ rowIndex: 2, columnIndex: 2 }}>
					<FocusDisplay />
					<FocusButton rowIndex={7} columnIndex={7} />
				</EmojiPickerListContextProvider>
			);
			const first = render(tree);
			await userEvent.click(screen.getByRole('button', { name: 'focus 7,7' }));
			expect(screen.getByText('focus: row 7, column 7')).toBeInTheDocument();
			first.unmount();

			render(tree);

			expect(screen.getByText('focus: row 2, column 2')).toBeInTheDocument();
		});

		it('should keep the focus of separate providers independent', async () => {
			render(
				<>
					<EmojiPickerListContextProvider initialEmojisFocus={{ rowIndex: 0, columnIndex: 0 }}>
						<FocusDisplay label="first list" />
						<FocusButton rowIndex={4} columnIndex={4} />
					</EmojiPickerListContextProvider>
					<EmojiPickerListContextProvider initialEmojisFocus={{ rowIndex: 1, columnIndex: 1 }}>
						<FocusDisplay label="second list" />
					</EmojiPickerListContextProvider>
				</>,
			);

			await userEvent.click(screen.getByRole('button', { name: 'focus 4,4' }));

			expect(screen.getByText('first list: row 4, column 4')).toBeInTheDocument();
			expect(screen.getByText('second list: row 1, column 1')).toBeInTheDocument();
		});

		it('should use the nearest provider for nested consumers', async () => {
			render(
				<EmojiPickerListContextProvider initialEmojisFocus={{ rowIndex: 1, columnIndex: 1 }}>
					<FocusDisplay label="outer" />
					<EmojiPickerListContextProvider initialEmojisFocus={{ rowIndex: 2, columnIndex: 2 }}>
						<FocusDisplay label="inner" />
						<FocusButton rowIndex={5} columnIndex={5} />
					</EmojiPickerListContextProvider>
				</EmojiPickerListContextProvider>,
			);

			await userEvent.click(screen.getByRole('button', { name: 'focus 5,5' }));

			expect(screen.getByText('outer: row 1, column 1')).toBeInTheDocument();
			expect(screen.getByText('inner: row 5, column 5')).toBeInTheDocument();
		});
	});
});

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
