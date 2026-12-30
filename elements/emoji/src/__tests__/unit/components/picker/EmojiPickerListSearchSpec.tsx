import React, { useLayoutEffect, useRef, useState } from 'react';

import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { EmojiPickerListSearch } from '../../../../components/picker/EmojiPickerListSearch';
import { EMOJI_SEARCH_DEBOUNCE } from '../../../../util/constants';
import { renderWithIntl } from '../../_testing-library';

function OpenPopover({ children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
	const ref = useRef<HTMLDivElement>(null);
	useLayoutEffect(() => {
		const el = ref.current;
		if (el) {
			el.setAttribute('popover', 'manual');
			el.showPopover();
		}
	}, []);
	return (
		<div ref={ref} {...props}>
			{children}
		</div>
	);
}

describe('EmojiPickerListSearch', () => {
	afterEach(() => jest.useRealTimers());

	it('focuses the search box and announces the count after a debounced change', async () => {
		jest.useFakeTimers();
		const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
		const onChange = jest.fn();
		function Search() {
			const [query, setQuery] = useState('');
			return (
				<EmojiPickerListSearch
					query={query}
					autoFocus
					resultsCount={2}
					onChange={(value) => {
						setQuery(value);
						onChange(value);
					}}
				/>
			);
		}
		renderWithIntl(<Search />);
		const input = screen.getByRole('searchbox');
		const status = screen.getByRole('status');
		act(() => jest.advanceTimersByTime(16));

		expect(input).toHaveFocus();
		expect(status).toBeEmptyDOMElement();

		await user.type(input, 'w');
		await user.type(input, 'ave');
		act(() => jest.advanceTimersByTime(EMOJI_SEARCH_DEBOUNCE - 1));
		expect(onChange).not.toHaveBeenCalled();
		act(() => jest.advanceTimersByTime(1));
		expect(onChange.mock.calls).toEqual([['wave']]);
		expect(status).toHaveTextContent('Found 2 emojis');

		await user.clear(input);
		act(() => jest.advanceTimersByTime(EMOJI_SEARCH_DEBOUNCE));
		expect(status).toHaveTextContent('Seeing all emojis');
	});

	it.each([
		['Emoji name', failGate],
		['Search emoji by name', passGate],
	] as const)('supports keyboard entry into the search box labelled %s', async (name, setGate) => {
		setGate('platform_ally_emoji_fixes_various');
		const user = userEvent.setup();
		function Search() {
			const [query, setQuery] = useState('');
			return <EmojiPickerListSearch query={query} resultsCount={0} onChange={setQuery} />;
		}
		const { container } = renderWithIntl(<Search />);
		const search = screen.getByRole('searchbox', { name });

		await user.tab();
		expect(search).toHaveFocus();
		await user.keyboard('w');
		expect(search).toHaveValue('w');
		await expect(container).toBeAccessible();
	});

	it('shows the initial query when a hidden search box is made visible', async () => {
		const onChange = jest.fn();
		const { container, rerender } = renderWithIntl(
			<EmojiPickerListSearch isVisible={false} query="wave" resultsCount={0} onChange={onChange} />,
		);
		expect(screen.queryByRole('searchbox')).toBeNull();
		await expect(container).toBeAccessible();

		rerender(<EmojiPickerListSearch query="wave" resultsCount={0} onChange={onChange} />);

		expect(screen.getByRole('searchbox')).toHaveValue('wave');
		expect(onChange).not.toHaveBeenCalled();
		await expect(container).toBeAccessible();
	});

	it('focuses the search box when hasOwningPopup is true and focus is on the owning popover container itself', () => {
		jest.useFakeTimers();
		renderWithIntl(
			<OpenPopover tabIndex={-1} data-testid="owning-popover">
				<div data-emoji-picker-container>
					<EmojiPickerListSearch autoFocus hasOwningPopup resultsCount={0} onChange={jest.fn()} />
				</div>
			</OpenPopover>,
		);

		const owningPopover = screen.getByTestId('owning-popover');
		owningPopover.focus();
		expect(owningPopover).toHaveFocus();

		act(() => jest.advanceTimersByTime(16));
		expect(screen.getByRole('searchbox')).toHaveFocus();
	});

	it('does not steal focus from a sibling control inside the owning popover when hasOwningPopup is true', () => {
		jest.useFakeTimers();
		renderWithIntl(
			<OpenPopover>
				<button type="button">Sibling control</button>
				<div data-emoji-picker-container>
					<EmojiPickerListSearch autoFocus hasOwningPopup resultsCount={0} onChange={jest.fn()} />
				</div>
			</OpenPopover>,
		);

		const siblingControl = screen.getByRole('button', { name: 'Sibling control' });
		siblingControl.focus();
		expect(siblingControl).toHaveFocus();

		act(() => jest.advanceTimersByTime(16));
		expect(siblingControl).toHaveFocus();
		expect(screen.getByRole('searchbox')).not.toHaveFocus();
	});

	it('falls back to the picker container when hasOwningPopup is true without a popover ancestor', () => {
		jest.useFakeTimers();
		renderWithIntl(
			<div data-emoji-picker-container>
				<button type="button">Picker control</button>
				<EmojiPickerListSearch autoFocus hasOwningPopup resultsCount={0} onChange={jest.fn()} />
			</div>,
		);

		const pickerControl = screen.getByRole('button', { name: 'Picker control' });
		pickerControl.focus();
		expect(pickerControl).toHaveFocus();

		act(() => jest.advanceTimersByTime(16));
		expect(pickerControl).toHaveFocus();
		expect(screen.getByRole('searchbox')).not.toHaveFocus();
	});

	it('still focuses the search box when hasOwningPopup is false and focus is in an outer popover outside the picker', () => {
		jest.useFakeTimers();
		renderWithIntl(
			<OpenPopover>
				<button type="button">Outer trigger</button>
				<div data-emoji-picker-container>
					<EmojiPickerListSearch autoFocus resultsCount={0} onChange={jest.fn()} />
				</div>
			</OpenPopover>,
		);

		const outerTrigger = screen.getByRole('button', { name: 'Outer trigger' });
		outerTrigger.focus();
		expect(outerTrigger).toHaveFocus();

		act(() => jest.advanceTimersByTime(16));
		expect(screen.getByRole('searchbox')).toHaveFocus();
	});
});
