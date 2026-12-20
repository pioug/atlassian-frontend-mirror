import React, { type ComponentProps } from 'react';

import * as reactVirtual from '@tanstack/react-virtual';
import { act, cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import FeatureGates from '@atlaskit/feature-gate-js-client/feature-gates';
import { skipAutoA11yFile } from '@atlassian/a11y-jest-testing/skip-file-decorator';

import {
	VirtualList,
	type ListRef,
	virtualListScrollContainerTestId,
} from '../../../../components/picker/VirtualList';
import { renderWithIntl } from '../../_testing-library';

// This file exposes one or more accessibility violations. Testing is currently skipped but violations need to
// be fixed in a timely manner or result in escalation. Once all violations have been fixed, you can remove
// the next line and associated import. For more information, see go/afm-a11y-tooling:jest
skipAutoA11yFile();

describe('VirtualList', () => {
	const onRowsRendered = jest.fn();

	const renderList = (
		ref?: React.Ref<ListRef>,
		rowRenderer: ComponentProps<typeof VirtualList>['rowRenderer'] = ({ index }) => (
			<div>{index}</div>
		),
	) => {
		return renderWithIntl(
			<VirtualList
				ref={ref}
				overscanRowCount={3}
				rowHeight={() => 40}
				rowRenderer={rowRenderer}
				onRowsRendered={onRowsRendered}
				rowCount={40}
				scrollToAlignment={'start'}
				width={200}
				height={400}
			/>,
		);
	};

	const mockRenderedRowBounds = () => {
		const scrollContainer = screen.getByTestId(virtualListScrollContainerTestId);
		scrollContainer.getBoundingClientRect = jest.fn(
			() =>
				({
					top: 0,
					bottom: 400,
				}) as DOMRect,
		);

		Array.from(scrollContainer.firstElementChild?.children ?? []).forEach((row, rowIndex) => {
			row.getBoundingClientRect = jest.fn(
				() =>
					({
						top: rowIndex * 40,
						bottom: rowIndex * 40 + 40,
					}) as DOMRect,
			);
		});
	};

	beforeEach(() => {
		jest
			.spyOn(FeatureGates, 'getExperimentValue')
			.mockImplementation((_experimentName, _parameterName, defaultValue) => defaultValue);
	});

	afterEach(() => {
		jest.restoreAllMocks();
		jest.resetAllMocks();
		cleanup();
		jest.useRealTimers();
	});

	it('exposes rendered row actions to keyboard users', async () => {
		const user = userEvent.setup();
		const onActivate = jest.fn();
		const { container } = renderList(undefined, ({ index }) => (
			<button type="button" onClick={() => onActivate(index)}>
				Emoji {index}
			</button>
		));

		await user.tab();
		expect(screen.getByRole('button', { name: 'Emoji 0' })).toHaveFocus();
		await user.keyboard('{Enter}');
		expect(onActivate).toHaveBeenCalledWith(0);
		await expect(container).toBeAccessible();
	});

	it('renders', async () => {
		const { container } = renderList();
		expect(container).toBeDefined();
	});

	it('only scrolls or moves focus when an imperative scroll has a row', () => {
		jest.useFakeTimers();
		const useVirtualizer = jest.spyOn(reactVirtual, 'useVirtualizer');
		const ref = React.createRef<ListRef>();
		renderList(ref, ({ index }) => (
			<button type="button" data-focus-index={`${index}-0`}>
				Emoji {index}
			</button>
		));
		// @ts-expect-error - TS2532 - Value may be undefined.
		const scrollToIndex = jest.spyOn(useVirtualizer.mock.results[0].value, 'scrollToIndex');
		const firstEmoji = screen.getByRole('button', { name: 'Emoji 0' });
		const targetEmoji = screen.getByRole('button', { name: 'Emoji 1' });
		firstEmoji.focus();

		ref.current!.scrollToRow();
		ref.current!.scrollToRowAndFocusLastEmoji();
		act(() => jest.advanceTimersByTime(100));

		expect(scrollToIndex).not.toHaveBeenCalled();
		expect(firstEmoji).toHaveFocus();

		ref.current!.scrollToRow(1);
		expect(scrollToIndex).toHaveBeenCalledWith(1, { align: 'start' });

		ref.current!.scrollToRowAndFocusLastEmoji(1);
		act(() => jest.advanceTimersByTime(100));

		expect(targetEmoji).toHaveFocus();
	});

	it('renders the correct list when scrolled', async () => {
		const { container } = renderList();
		expect(container).toBeDefined();

		await waitFor(() => {
			expect(screen.queryByText('3')).toBeInTheDocument();
		});

		onRowsRendered.mockClear();
		// JSDOM requires an explicit scroll event after the viewport offset changes.
		fireEvent.scroll(screen.getByTestId(virtualListScrollContainerTestId), {
			target: { scrollTop: 1000 },
		});
		await waitFor(() => {
			expect(screen.queryByText('22')).toBeInTheDocument();
			expect(onRowsRendered).toHaveBeenCalled();
		});
	});

	it('onRowsRendered is called with correct first visible row index', async () => {
		const { container } = renderList();
		expect(container).toBeDefined();
		await waitFor(() => {
			expect(screen.queryByText('3')).toBeInTheDocument();
		});

		onRowsRendered.mockClear();
		fireEvent.scroll(screen.getByTestId(virtualListScrollContainerTestId), {
			target: { scrollTop: 1000 },
		});
		await waitFor(() => {
			expect(screen.queryByText('22')).toBeInTheDocument();
		});
		mockRenderedRowBounds();
		onRowsRendered.mockClear();
		fireEvent.scroll(screen.getByTestId(virtualListScrollContainerTestId), {
			target: { scrollTop: 1000 },
		});
		await waitFor(() => {
			expect(onRowsRendered).toHaveBeenCalledWith({ startIndex: 22 });
		});
	});

	it('scrolls to an unmounted emoji row before focusing its emoji', () => {
		jest.useFakeTimers();
		const useVirtualizer = jest.spyOn(reactVirtual, 'useVirtualizer');
		const ref = React.createRef<ListRef>();
		renderList(ref, ({ index }) => (
			<button type="button" data-focus-index={`${index}-0`}>
				Emoji {index}
			</button>
		));
		// @ts-expect-error - TS2532 - Value may be undefined.
		const scrollToIndex = jest.spyOn(useVirtualizer.mock.results[0].value, 'scrollToIndex');
		const start = screen.getByRole('button', { name: 'Emoji 0' });
		start.focus();
		expect(screen.queryByRole('button', { name: 'Emoji 25' })).not.toBeInTheDocument();

		ref.current!.focusEmojiPreservingScroll(25, 0);
		expect(scrollToIndex).toHaveBeenCalledWith(25);
		expect(start).toHaveFocus();

		fireEvent.scroll(screen.getByTestId(virtualListScrollContainerTestId), {
			target: { scrollTop: 1000 },
		});
		const target = screen.getByRole('button', { name: 'Emoji 25' });
		const focus = jest.spyOn(target, 'focus');
		act(() => jest.advanceTimersByTime(100));

		expect(target).toHaveFocus();
		expect(focus).toHaveBeenCalledWith({ preventScroll: true });
	});
});
