import React, { useContext } from 'react';

import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import {
	EmojiPickerListContext,
	EmojiPickerListContextProvider,
} from '../../../../context/EmojiPickerListContext';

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
